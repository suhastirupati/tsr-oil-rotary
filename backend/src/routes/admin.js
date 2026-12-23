import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/index.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { uploadImage } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { slugify } from '../utils/crypto.js';

const router = Router();
router.use(requireAuth, requireAdmin);

const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(1).max(40),
  sku: z.string().trim().min(2).max(60),
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).nullable().optional(),
  stockQty: z.number().int().min(0),
  weightGrams: z.number().int().min(0).nullable().optional(),
  isDefault: z.boolean().optional().default(false),
});

const productUpsertSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().max(160).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  subtitle: z.string().trim().max(200).optional().or(z.literal('')),
  description: z.string().trim().min(10).max(3000),
  origin: z.string().trim().max(120).optional().or(z.literal('')),
  extractionMethod: z.string().trim().max(120).optional().or(z.literal('')),
  shelfLife: z.string().trim().max(80).optional().or(z.literal('')),
  ingredients: z.string().trim().max(500).optional().or(z.literal('')),
  badge: z.string().trim().max(40).optional().or(z.literal('')),
  tags: z.array(z.string().trim().max(40)).optional().default([]),
  benefits: z.array(z.string().trim().max(160)).optional().default([]),
  nutritionFacts: z.record(z.string(), z.string()).optional().default({}),
  imageUrl: z.string().trim().max(500).optional().or(z.literal('')),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  variants: z.array(variantInputSchema).min(1, 'At least one size/price variant is required.'),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
});

const couponSchema = z.object({
  code: z.string().trim().min(3).max(40).toUpperCase(),
  description: z.string().trim().max(200).optional().or(z.literal('')),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).default(0),
  maxDiscountAmount: z.number().positive().nullable().optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

// OVERVIEW & ANALYTICS
router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [kpiRes, statusRes, lowStockRes, recentRes, dailyRes, categoryRes] = await Promise.all([
      query(`
        SELECT
          COALESCE(SUM(total_amount) FILTER (WHERE status <> 'cancelled'), 0)::numeric(12,2) AS total_revenue,
          COUNT(*)::int AS total_orders,
          COUNT(*) FILTER (WHERE status IN ('pending','confirmed','processing'))::int AS open_orders,
          (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS total_customers,
          (SELECT COUNT(*)::int FROM products WHERE is_active = TRUE) AS total_products,
          (SELECT COUNT(*)::int FROM contact_messages WHERE status = 'new') AS new_messages,
          (SELECT COUNT(*)::int FROM newsletter_subscribers WHERE is_active = TRUE) AS subscribers
        FROM orders
      `),
      query(`SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status`),
      query(`
        SELECT pv.id, pv.label, pv.sku, pv.stock_qty, p.name AS product_name, p.slug
        FROM product_variants pv
        JOIN products p ON p.id = pv.product_id
        WHERE pv.is_active = TRUE AND p.is_active = TRUE AND pv.stock_qty <= 12
        ORDER BY pv.stock_qty ASC
        LIMIT 8
      `),
      query(`
        SELECT id, order_number, status, payment_method, payment_status, total_amount, shipping_address, created_at
        FROM orders ORDER BY created_at DESC LIMIT 6
      `),
      query(`
        SELECT TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
               COALESCE(SUM(total_amount) FILTER (WHERE status <> 'cancelled'), 0)::numeric(12,2) AS revenue,
               COUNT(*)::int AS orders
        FROM orders
        WHERE created_at >= NOW() - INTERVAL '14 days'
        GROUP BY DATE_TRUNC('day', created_at)
        ORDER BY DATE_TRUNC('day', created_at) ASC
      `),
      query(`
        SELECT COALESCE(c.name, 'Other') AS category,
               COALESCE(SUM(oi.line_total), 0)::numeric(12,2) AS revenue,
               COALESCE(SUM(oi.quantity), 0)::int AS units
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id AND o.status <> 'cancelled'
        LEFT JOIN products p ON p.id = oi.product_id
        LEFT JOIN categories c ON c.id = p.category_id
        GROUP BY COALESCE(c.name, 'Other')
        ORDER BY revenue DESC
      `),
    ]);

    res.json({
      kpis: {
        totalRevenue: Number(kpiRes.rows[0].total_revenue || 0),
        totalOrders: kpiRes.rows[0].total_orders,
        openOrders: kpiRes.rows[0].open_orders,
        totalCustomers: kpiRes.rows[0].total_customers,
        totalProducts: kpiRes.rows[0].total_products,
        newMessages: kpiRes.rows[0].new_messages,
        subscribers: kpiRes.rows[0].subscribers,
      },
      ordersByStatus: statusRes.rows,
      lowStock: lowStockRes.rows,
      recentOrders: recentRes.rows.map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.shipping_address?.fullName || 'Customer',
        status: o.status,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        totalAmount: Number(o.total_amount),
        createdAt: o.created_at,
      })),
      salesTrend: dailyRes.rows.map((d) => ({
        day: d.day,
        revenue: Number(d.revenue),
        orders: d.orders,
      })),
      categorySales: categoryRes.rows.map((c) => ({
        category: c.category,
        revenue: Number(c.revenue),
        units: c.units,
      })),
    });
  })
);

// IMAGE UPLOAD
router.post(
  '/upload',
  uploadImage.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError('Please attach an image file (JPG, PNG, or WEBP).', 400);
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  })
);

// PRODUCTS CRUD
router.get(
  '/products',
  asyncHandler(async (_req, res) => {
    const { rows: products } = await query(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.created_at DESC
    `);
    const { rows: variants } = await query(
      'SELECT * FROM product_variants ORDER BY is_default DESC, price ASC'
    );
    const byProd = new Map();
    for (const v of variants) {
      if (!byProd.has(v.product_id)) byProd.set(v.product_id, []);
      byProd.get(v.product_id).push({
        id: v.id,
        label: v.label,
        sku: v.sku,
        price: Number(v.price),
        compareAtPrice: v.compare_at_price !== null ? Number(v.compare_at_price) : null,
        stockQty: v.stock_qty,
        weightGrams: v.weight_grams,
        isDefault: v.is_default,
        isActive: v.is_active,
      });
    }
    res.json({
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryId: p.category_id,
        categoryName: p.category_name,
        subtitle: p.subtitle || '',
        description: p.description,
        origin: p.origin || '',
        extractionMethod: p.extraction_method || '',
        shelfLife: p.shelf_life || '',
        ingredients: p.ingredients || '',
        badge: p.badge || '',
        tags: p.tags || [],
        benefits: p.benefits || [],
        nutritionFacts: p.nutrition_facts || {},
        imageUrl: p.image_url || '',
        isFeatured: p.is_featured,
        isBestseller: p.is_bestseller,
        isActive: p.is_active,
        ratingAvg: Number(p.rating_avg || 0),
        ratingCount: p.rating_count,
        variants: byProd.get(p.id) || [],
        createdAt: p.created_at,
      })),
    });
  })
);

router.post(
  '/products',
  validateBody(productUpsertSchema),
  asyncHandler(async (req, res) => {
    const p = req.validatedBody;
    const slug = slugify(p.slug || p.name);
    if (!slug) throw new AppError('Could not generate a valid slug.', 400);

    const createdId = await withTransaction(async (tx) => {
      const { rows } = await tx.query(
        `INSERT INTO products (
           category_id, name, slug, subtitle, description, origin, extraction_method, shelf_life,
           ingredients, badge, tags, benefits, nutrition_facts, image_url, is_featured, is_bestseller, is_active
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17)
         RETURNING id`,
        [
          p.categoryId || null,
          p.name,
          slug,
          p.subtitle || null,
          p.description,
          p.origin || null,
          p.extractionMethod || null,
          p.shelfLife || null,
          p.ingredients || null,
          p.badge || null,
          p.tags,
          p.benefits,
          JSON.stringify(p.nutritionFacts || {}),
          p.imageUrl || '/images/oil-groundnut.svg',
          p.isFeatured,
          p.isBestseller,
          p.isActive,
        ]
      );
      const productId = rows[0].id;
      let hasDefault = p.variants.some((v) => v.isDefault);
      for (let i = 0; i < p.variants.length; i++) {
        const v = p.variants[i];
        await tx.query(
          `INSERT INTO product_variants (product_id, label, sku, price, compare_at_price, stock_qty, weight_grams, is_default)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [
            productId,
            v.label,
            v.sku.toUpperCase(),
            v.price,
            v.compareAtPrice ?? null,
            v.stockQty,
            v.weightGrams ?? null,
            hasDefault ? Boolean(v.isDefault) : i === 0,
          ]
        );
      }
      return productId;
    });

    res.status(201).json({ id: createdId, slug, message: 'Product created.' });
  })
);

router.put(
  '/products/:id',
  validateBody(productUpsertSchema),
  asyncHandler(async (req, res) => {
    const p = req.validatedBody;
    const slug = slugify(p.slug || p.name);
    await withTransaction(async (tx) => {
      const check = await tx.query('SELECT id FROM products WHERE id = $1', [req.params.id]);
      if (!check.rows.length) throw new AppError('Product not found.', 404);

      await tx.query(
        `UPDATE products SET
           category_id=$1, name=$2, slug=$3, subtitle=$4, description=$5, origin=$6,
           extraction_method=$7, shelf_life=$8, ingredients=$9, badge=$10, tags=$11,
           benefits=$12, nutrition_facts=$13::jsonb, image_url=$14, is_featured=$15,
           is_bestseller=$16, is_active=$17
         WHERE id=$18`,
        [
          p.categoryId || null,
          p.name,
          slug,
          p.subtitle || null,
          p.description,
          p.origin || null,
          p.extractionMethod || null,
          p.shelfLife || null,
          p.ingredients || null,
          p.badge || null,
          p.tags,
          p.benefits,
          JSON.stringify(p.nutritionFacts || {}),
          p.imageUrl || '/images/oil-groundnut.svg',
          p.isFeatured,
          p.isBestseller,
          p.isActive,
          req.params.id,
        ]
      );

      const keepIds = [];
      const hasDefault = p.variants.some((v) => v.isDefault);
      for (let i = 0; i < p.variants.length; i++) {
        const v = p.variants[i];
        const isDef = hasDefault ? Boolean(v.isDefault) : i === 0;
        if (v.id) {
          await tx.query(
            `UPDATE product_variants
             SET label=$1, sku=$2, price=$3, compare_at_price=$4, stock_qty=$5, weight_grams=$6, is_default=$7, is_active=TRUE
             WHERE id=$8 AND product_id=$9`,
            [v.label, v.sku.toUpperCase(), v.price, v.compareAtPrice ?? null, v.stockQty, v.weightGrams ?? null, isDef, v.id, req.params.id]
          );
          keepIds.push(v.id);
        } else {
          const { rows: vr } = await tx.query(
            `INSERT INTO product_variants (product_id, label, sku, price, compare_at_price, stock_qty, weight_grams, is_default)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
            [req.params.id, v.label, v.sku.toUpperCase(), v.price, v.compareAtPrice ?? null, v.stockQty, v.weightGrams ?? null, isDef]
          );
          keepIds.push(vr[0].id);
        }
      }

      if (keepIds.length) {
        await tx.query(
          `UPDATE product_variants SET is_active = FALSE WHERE product_id = $1 AND NOT (id = ANY($2::uuid[]))`,
          [req.params.id, keepIds]
        );
      }
    });

    res.json({ message: 'Product updated.' });
  })
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows.length) throw new AppError('Product not found.', 404);
    res.json({ message: 'Product deleted.' });
  })
);

// ORDERS MANAGEMENT
router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const status = String(req.query.status || '').trim();
    const params = [];
    let where = '';
    if (status && status !== 'all') {
      params.push(status);
      where = 'WHERE o.status = $1';
    }
    const { rows: orders } = await query(
      `SELECT o.* FROM orders o ${where} ORDER BY o.created_at DESC LIMIT 150`,
      params
    );
    const ids = orders.map((o) => o.id);
    const itemsByOrder = new Map();
    if (ids.length) {
      const { rows: items } = await query('SELECT * FROM order_items WHERE order_id = ANY($1::uuid[])', [ids]);
      for (const it of items) {
        if (!itemsByOrder.has(it.order_id)) itemsByOrder.set(it.order_id, []);
        itemsByOrder.get(it.order_id).push({
          id: it.id,
          productName: it.product_name,
          variantLabel: it.variant_label,
          quantity: it.quantity,
          unitPrice: Number(it.unit_price),
          lineTotal: Number(it.line_total),
        });
      }
    }

    res.json({
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        status: o.status,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        paymentReference: o.payment_reference || '',
        subtotal: Number(o.subtotal),
        discountAmount: Number(o.discount_amount),
        shippingFee: Number(o.shipping_fee),
        totalAmount: Number(o.total_amount),
        couponCode: o.coupon_code,
        shippingAddress: o.shipping_address,
        notes: o.notes || '',
        items: itemsByOrder.get(o.id) || [],
        createdAt: o.created_at,
      })),
    });
  })
);

router.patch(
  '/orders/:id/status',
  validateBody(updateOrderStatusSchema),
  asyncHandler(async (req, res) => {
    const { status, paymentStatus } = req.validatedBody;
    const { rows } = await query(
      `UPDATE orders
       SET status = $1,
           payment_status = COALESCE($2, payment_status)
       WHERE id = $3
       RETURNING id, order_number, status, payment_status`,
      [status, paymentStatus || null, req.params.id]
    );
    if (!rows.length) throw new AppError('Order not found.', 404);
    res.json({ order: rows[0] });
  })
);

// CUSTOMERS
router.get(
  '/customers',
  asyncHandler(async (_req, res) => {
    const { rows } = await query(`
      SELECT u.id, u.email, u.full_name, u.phone, u.role, u.is_active, u.created_at,
             COUNT(o.id)::int AS order_count,
             COALESCE(SUM(o.total_amount) FILTER (WHERE o.status <> 'cancelled'), 0)::numeric(12,2) AS lifetime_spend
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    res.json({
      customers: rows.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.full_name,
        phone: u.phone || '',
        role: u.role,
        isActive: u.is_active,
        orderCount: u.order_count,
        lifetimeSpend: Number(u.lifetime_spend),
        createdAt: u.created_at,
      })),
    });
  })
);

// COUPONS
router.get(
  '/coupons',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json({
      coupons: rows.map((c) => ({
        id: c.id,
        code: c.code,
        description: c.description || '',
        discountType: c.discount_type,
        discountValue: Number(c.discount_value),
        minOrderAmount: Number(c.min_order_amount),
        maxDiscountAmount: c.max_discount_amount !== null ? Number(c.max_discount_amount) : null,
        usageLimit: c.usage_limit,
        usedCount: c.used_count,
        expiresAt: c.expires_at,
        isActive: c.is_active,
      })),
    });
  })
);

router.post(
  '/coupons',
  validateBody(couponSchema),
  asyncHandler(async (req, res) => {
    const c = req.validatedBody;
    const { rows } = await query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [c.code, c.description || null, c.discountType, c.discountValue, c.minOrderAmount, c.maxDiscountAmount ?? null, c.usageLimit ?? null, c.expiresAt || null, c.isActive]
    );
    res.status(201).json({ coupon: rows[0] });
  })
);

router.patch(
  '/coupons/:id',
  asyncHandler(async (req, res) => {
    const isActive = Boolean(req.body.isActive);
    const { rows } = await query('UPDATE coupons SET is_active = $1 WHERE id = $2 RETURNING id, is_active', [
      isActive,
      req.params.id,
    ]);
    if (!rows.length) throw new AppError('Coupon not found.', 404);
    res.json({ coupon: rows[0] });
  })
);

router.delete(
  '/coupons/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM coupons WHERE id = $1', [req.params.id]);
    res.json({ message: 'Coupon deleted.' });
  })
);

// REVIEWS MODERATION
router.get(
  '/reviews',
  asyncHandler(async (_req, res) => {
    const { rows } = await query(`
      SELECT r.*, p.name AS product_name
      FROM reviews r
      JOIN products p ON p.id = r.product_id
      ORDER BY r.created_at DESC
    `);
    res.json({
      reviews: rows.map((r) => ({
        id: r.id,
        productId: r.product_id,
        productName: r.product_name,
        authorName: r.author_name,
        rating: r.rating,
        title: r.title || '',
        body: r.body,
        isVerifiedPurchase: r.is_verified_purchase,
        isApproved: r.is_approved,
        isFeatured: r.is_featured,
        createdAt: r.created_at,
      })),
    });
  })
);

router.patch(
  '/reviews/:id',
  asyncHandler(async (req, res) => {
    const isApproved = req.body.isApproved !== undefined ? Boolean(req.body.isApproved) : undefined;
    const isFeatured = req.body.isFeatured !== undefined ? Boolean(req.body.isFeatured) : undefined;

    await withTransaction(async (tx) => {
      const existing = await tx.query('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
      if (!existing.rows.length) throw new AppError('Review not found.', 404);
      const r = existing.rows[0];
      await tx.query('UPDATE reviews SET is_approved = $1, is_featured = $2 WHERE id = $3', [
        isApproved ?? r.is_approved,
        isFeatured ?? r.is_featured,
        req.params.id,
      ]);
      await tx.query(
        `UPDATE products
         SET rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_id = $1 AND is_approved = TRUE), 0),
             rating_count = (SELECT COUNT(*)::int FROM reviews WHERE product_id = $1 AND is_approved = TRUE)
         WHERE id = $1`,
        [r.product_id]
      );
    });
    res.json({ message: 'Review updated.' });
  })
);

// CONTACT MESSAGES & NEWSLETTER
router.get(
  '/messages',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ messages: rows });
  })
);

router.patch(
  '/messages/:id',
  asyncHandler(async (req, res) => {
    const status = req.body.status;
    if (!['new', 'in_progress', 'resolved'].includes(status)) {
      throw new AppError('Invalid message status.', 400);
    }
    await query('UPDATE contact_messages SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ message: 'Message status updated.' });
  })
);

router.get(
  '/newsletter',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC');
    res.json({ subscribers: rows });
  })
);

export default router;
