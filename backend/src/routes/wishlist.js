import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const toggleSchema = z.object({ productId: z.string().uuid() });
const syncSchema = z.object({ productIds: z.array(z.string().uuid()).max(100) });

async function getUserWishlist(userId) {
  const { rows } = await query(
    `SELECT p.id, p.name, p.slug, p.subtitle, p.image_url, p.badge, p.rating_avg, p.rating_count,
            c.name AS category_name, c.slug AS category_slug,
            COALESCE((SELECT MIN(pv.price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE), 0) AS min_price,
            (SELECT pv.id FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE ORDER BY pv.is_default DESC, pv.price ASC LIMIT 1) AS default_variant_id,
            (SELECT pv.label FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE ORDER BY pv.is_default DESC, pv.price ASC LIMIT 1) AS default_variant_label,
            (SELECT pv.stock_qty FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = TRUE ORDER BY pv.is_default DESC, pv.price ASC LIMIT 1) AS default_stock_qty
     FROM wishlist_items wi
     JOIN products p ON p.id = wi.product_id
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE wi.user_id = $1 AND p.is_active = TRUE
     ORDER BY wi.created_at DESC`,
    [userId]
  );

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    subtitle: r.subtitle,
    imageUrl: r.image_url,
    badge: r.badge,
    ratingAvg: Number(r.rating_avg || 0),
    ratingCount: Number(r.rating_count || 0),
    minPrice: Number(r.min_price || 0),
    category: r.category_slug ? { name: r.category_name, slug: r.category_slug } : null,
    defaultVariant: r.default_variant_id
      ? { id: r.default_variant_id, label: r.default_variant_label, price: Number(r.min_price), stockQty: r.default_stock_qty }
      : null,
  }));
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await getUserWishlist(req.user.id);
    res.json({ items, productIds: items.map((i) => i.id) });
  })
);

router.post(
  '/toggle',
  validateBody(toggleSchema),
  asyncHandler(async (req, res) => {
    const { productId } = req.validatedBody;
    const prod = await query('SELECT id FROM products WHERE id = $1 AND is_active = TRUE', [productId]);
    if (!prod.rows.length) throw new AppError('Product not found.', 404);

    const existing = await query(
      'SELECT id FROM wishlist_items WHERE user_id = $1 AND product_id = $2',
      [req.user.id, productId]
    );
    let saved = false;
    if (existing.rows.length) {
      await query('DELETE FROM wishlist_items WHERE id = $1', [existing.rows[0].id]);
    } else {
      await query('INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2)', [req.user.id, productId]);
      saved = true;
    }

    const items = await getUserWishlist(req.user.id);
    res.json({ saved, items, productIds: items.map((i) => i.id) });
  })
);

router.post(
  '/sync',
  validateBody(syncSchema),
  asyncHandler(async (req, res) => {
    for (const productId of req.validatedBody.productIds) {
      await query(
        `INSERT INTO wishlist_items (user_id, product_id)
         SELECT $1, id FROM products WHERE id = $2 AND is_active = TRUE
         ON CONFLICT (user_id, product_id) DO NOTHING`,
        [req.user.id, productId]
      );
    }
    const items = await getUserWishlist(req.user.id);
    res.json({ items, productIds: items.map((i) => i.id) });
  })
);

export default router;
