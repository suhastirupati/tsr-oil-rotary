import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal('')),
  body: z.string().trim().min(10, 'Review must be at least 10 characters.').max(1200),
});

async function attachVariants(products) {
  if (!products.length) return [];
  const ids = products.map((p) => p.id);
  const { rows: variants } = await query(
    `SELECT id, product_id, label, sku, price, compare_at_price, stock_qty, weight_grams, is_default, is_active
     FROM product_variants
     WHERE product_id = ANY($1::uuid[]) AND is_active = TRUE
     ORDER BY is_default DESC, price ASC`,
    [ids]
  );

  const byProduct = new Map();
  for (const v of variants) {
    if (!byProduct.has(v.product_id)) byProduct.set(v.product_id, []);
    byProduct.get(v.product_id).push({
      id: v.id,
      productId: v.product_id,
      label: v.label,
      sku: v.sku,
      price: Number(v.price),
      compareAtPrice: v.compare_at_price !== null ? Number(v.compare_at_price) : null,
      stockQty: v.stock_qty,
      weightGrams: v.weight_grams,
      isDefault: v.is_default,
    });
  }

  return products.map((p) => {
    const pv = byProduct.get(p.id) || [];
    const defaultVariant = pv.find((x) => x.isDefault) || pv[0] || null;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      subtitle: p.subtitle,
      description: p.description,
      origin: p.origin,
      extractionMethod: p.extraction_method,
      shelfLife: p.shelf_life,
      ingredients: p.ingredients,
      badge: p.badge,
      tags: p.tags || [],
      benefits: p.benefits || [],
      nutritionFacts: p.nutrition_facts || {},
      imageUrl: p.image_url,
      galleryUrls: p.gallery_urls || [],
      isFeatured: p.is_featured,
      isBestseller: p.is_bestseller,
      ratingAvg: Number(p.rating_avg || 0),
      ratingCount: Number(p.rating_count || 0),
      category: p.category_id
        ? { id: p.category_id, name: p.category_name, slug: p.category_slug }
        : null,
      variants: pv,
      minPrice: pv.length ? Math.min(...pv.map((x) => x.price)) : 0,
      maxPrice: pv.length ? Math.max(...pv.map((x) => x.price)) : 0,
      inStock: pv.some((x) => x.stockQty > 0),
      defaultVariant,
    };
  });
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      q = '',
      category = '',
      tag = '',
      featured,
      bestseller,
      minPrice,
      maxPrice,
      inStock,
      sort = 'featured',
      page = '1',
      limit = '24',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 24));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ['p.is_active = TRUE'];
    const params = [];

    if (String(q).trim()) {
      params.push(`%${String(q).trim()}%`);
      conditions.push(
        `(p.name ILIKE $${params.length} OR p.subtitle ILIKE $${params.length} OR p.description ILIKE $${params.length} OR p.ingredients ILIKE $${params.length} OR c.name ILIKE $${params.length})`
      );
    }
    if (String(category).trim() && category !== 'all') {
      params.push(String(category).trim());
      conditions.push(`c.slug = $${params.length}`);
    }
    if (String(tag).trim()) {
      params.push(String(tag).trim());
      conditions.push(`$${params.length} = ANY(p.tags)`);
    }
    if (featured === 'true') {
      conditions.push('p.is_featured = TRUE');
    }
    if (bestseller === 'true') {
      conditions.push('p.is_bestseller = TRUE');
    }
    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      params.push(Number(minPrice));
      conditions.push(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE AND pv.price >= $${params.length})`
      );
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      params.push(Number(maxPrice));
      conditions.push(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE AND pv.price <= $${params.length})`
      );
    }
    if (inStock === 'true') {
      conditions.push(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE AND pv.stock_qty > 0)`
      );
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    let orderBy = 'ORDER BY p.is_bestseller DESC, p.is_featured DESC, p.created_at DESC';
    if (sort === 'newest') orderBy = 'ORDER BY p.created_at DESC';
    else if (sort === 'rating') orderBy = 'ORDER BY p.rating_avg DESC, p.rating_count DESC';
    else if (sort === 'price_asc') {
      orderBy =
        'ORDER BY COALESCE((SELECT MIN(pv.price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE), 0) ASC';
    } else if (sort === 'price_desc') {
      orderBy =
        'ORDER BY COALESCE((SELECT MIN(pv.price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE), 0) DESC';
    }

    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereClause}`,
      params
    );
    const total = countResult.rows[0]?.total || 0;

    const listParams = [...params, limitNum, offset];
    const { rows } = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ${orderBy}
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    const products = await attachVariants(rows);

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  })
);

router.get(
  '/live-rates',
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const { rows } = await query(`
      SELECT
        pv.id AS variant_id,
        pv.label AS variant_label,
        pv.sku,
        pv.price,
        pv.compare_at_price,
        pv.stock_qty,
        pv.weight_grams,
        pv.is_default,
        p.id AS product_id,
        p.name AS product_name,
        p.slug,
        p.subtitle,
        p.origin,
        p.extraction_method,
        p.badge,
        p.image_url,
        p.is_bestseller,
        p.rating_avg,
        p.rating_count,
        p.updated_at,
        c.name AS category_name,
        c.slug AS category_slug
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE pv.is_active = TRUE AND p.is_active = TRUE
      ORDER BY COALESCE(c.display_order, 99) ASC, p.is_bestseller DESC, p.name ASC, pv.price ASC
    `);

    const items = rows.map((r) => {
      const price = Number(r.price);
      const compareAtPrice = r.compare_at_price !== null ? Number(r.compare_at_price) : null;
      const stockQty = Number(r.stock_qty);
      const discountPct =
        compareAtPrice && compareAtPrice > price
          ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
          : 0;

      // Determine approximate stock status & progress bar ratio (capped visually at 80 units for healthy bar)
      const stockStatus = stockQty <= 0 ? 'sold_out' : stockQty <= 15 ? 'low_stock' : 'in_stock';
      const stockPct = stockQty <= 0 ? 0 : Math.min(100, Math.max(8, Math.round((stockQty / 80) * 100)));

      // Extract rough unit size for ₹/100ml or ₹/100g comparison
      let pricePer100 = null;
      let unitLabel = '100g';
      const labelLower = String(r.variant_label || '').toLowerCase();
      const numMatch = labelLower.match(/([\d.]+)\s*(ml|l|g|kg)/);
      if (numMatch && !labelLower.includes('×') && !labelLower.includes('x')) {
        let amount = parseFloat(numMatch[1]);
        const unit = numMatch[2];
        if (unit === 'l') {
          amount *= 1000;
          unitLabel = '100ml';
        } else if (unit === 'ml') {
          unitLabel = '100ml';
        } else if (unit === 'kg') {
          amount *= 1000;
          unitLabel = '100g';
        }
        if (amount > 0) {
          pricePer100 = Number(((price / amount) * 100).toFixed(0));
        }
      }

      return {
        variantId: r.variant_id,
        productId: r.product_id,
        productName: r.product_name,
        slug: r.slug,
        subtitle: r.subtitle || '',
        origin: r.origin || '',
        extractionMethod: r.extraction_method || '',
        badge: r.badge || '',
        imageUrl: r.image_url,
        category: r.category_slug ? { name: r.category_name, slug: r.category_slug } : null,
        label: r.variant_label,
        sku: r.sku,
        price,
        compareAtPrice,
        discountPct,
        pricePer100,
        unitLabel,
        stockQty,
        stockStatus,
        stockPct,
        isDefault: r.is_default,
        isBestseller: r.is_bestseller,
        ratingAvg: Number(r.rating_avg || 0),
        ratingCount: Number(r.rating_count || 0),
        updatedAt: r.updated_at,
      };
    });

    const summary = {
      totalSkus: items.length,
      totalUnitsLeft: items.reduce((sum, i) => sum + i.stockQty, 0),
      lowStockCount: items.filter((i) => i.stockStatus === 'low_stock').length,
      soldOutCount: items.filter((i) => i.stockStatus === 'sold_out').length,
      lowestPrice: items.length ? Math.min(...items.map((i) => i.price)) : 0,
    };

    res.json({
      updatedAt: new Date().toISOString(),
      summary,
      items,
    });
  })
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const { rows } = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = $1 AND p.is_active = TRUE`,
      [slug]
    );
    if (!rows.length) {
      throw new AppError('Product not found.', 404);
    }
    const [product] = await attachVariants(rows);

    const { rows: reviews } = await query(
      `SELECT id, author_name, rating, title, body, is_verified_purchase, created_at
       FROM reviews
       WHERE product_id = $1 AND is_approved = TRUE
       ORDER BY created_at DESC`,
      [product.id]
    );

    const { rows: relatedRows } = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = TRUE AND p.id <> $1
       ORDER BY (p.category_id = $2) DESC, p.is_bestseller DESC
       LIMIT 4`,
      [product.id, rows[0].category_id]
    );
    const related = await attachVariants(relatedRows);

    res.json({
      product,
      reviews: reviews.map((r) => ({
        id: r.id,
        authorName: r.author_name,
        rating: r.rating,
        title: r.title,
        body: r.body,
        isVerifiedPurchase: r.is_verified_purchase,
        createdAt: r.created_at,
      })),
      related,
    });
  })
);

router.post(
  '/:id/reviews',
  requireAuth,
  validateBody(reviewSchema),
  asyncHandler(async (req, res) => {
    const productId = req.params.id;
    const { rating, title, body } = req.validatedBody;

    const created = await withTransaction(async (tx) => {
      const prodCheck = await tx.query('SELECT id FROM products WHERE id = $1 AND is_active = TRUE', [productId]);
      if (!prodCheck.rows.length) throw new AppError('Product not found.', 404);

      const purchaseCheck = await tx.query(
        `SELECT 1 FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status <> 'cancelled'
         LIMIT 1`,
        [req.user.id, productId]
      );
      const isVerified = purchaseCheck.rows.length > 0;

      const { rows: inserted } = await tx.query(
        `INSERT INTO reviews (product_id, user_id, author_name, rating, title, body, is_verified_purchase, is_approved)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
         RETURNING id, author_name, rating, title, body, is_verified_purchase, created_at`,
        [productId, req.user.id, req.user.full_name, rating, title || null, body, isVerified]
      );

      await tx.query(
        `UPDATE products
         SET rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_id = $1 AND is_approved = TRUE), 0),
             rating_count = (SELECT COUNT(*)::int FROM reviews WHERE product_id = $1 AND is_approved = TRUE)
         WHERE id = $1`,
        [productId]
      );

      return inserted[0];
    });

    res.status(201).json({
      review: {
        id: created.id,
        authorName: created.author_name,
        rating: created.rating,
        title: created.title,
        body: created.body,
        isVerifiedPurchase: created.is_verified_purchase,
        createdAt: created.created_at,
      },
    });
  })
);

export default router;
