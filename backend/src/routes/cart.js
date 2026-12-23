import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import { calculateOrderTotals } from '../utils/pricing.js';

const router = Router();

const addItemSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid(),
  quantity: z.number().int().min(1).max(50).default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(1).max(50),
});

const syncSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .max(50),
});

async function fetchUserCart(userId) {
  const { rows } = await query(
    `SELECT
       ci.id, ci.quantity, ci.product_id, ci.variant_id,
       p.name AS product_name, p.slug AS product_slug, p.image_url, p.is_active AS product_active,
       pv.label AS variant_label, pv.sku, pv.price AS unit_price, pv.compare_at_price, pv.stock_qty, pv.is_active AS variant_active
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN product_variants pv ON pv.id = ci.variant_id
     WHERE ci.user_id = $1
     ORDER BY ci.created_at ASC`,
    [userId]
  );

  const items = rows
    .filter((r) => r.product_active && r.variant_active)
    .map((r) => ({
      id: r.id,
      productId: r.product_id,
      variantId: r.variant_id,
      productName: r.product_name,
      slug: r.product_slug,
      imageUrl: r.image_url,
      variantLabel: r.variant_label,
      sku: r.sku,
      unitPrice: Number(r.unit_price),
      compareAtPrice: r.compare_at_price !== null ? Number(r.compare_at_price) : null,
      stockQty: r.stock_qty,
      quantity: r.quantity,
      lineTotal: Number((Number(r.unit_price) * r.quantity).toFixed(2)),
    }));

  const totals = calculateOrderTotals(
    items.map((i) => ({ unit_price: i.unitPrice, quantity: i.quantity }))
  );

  return {
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    ...totals,
  };
}

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await fetchUserCart(req.user.id);
    res.json(cart);
  })
);

router.post(
  '/items',
  validateBody(addItemSchema),
  asyncHandler(async (req, res) => {
    const { productId, variantId, quantity } = req.validatedBody;
    const { rows: variantRows } = await query(
      `SELECT pv.id, pv.stock_qty, pv.product_id
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       WHERE pv.id = $1 AND pv.product_id = $2 AND pv.is_active = TRUE AND p.is_active = TRUE`,
      [variantId, productId]
    );
    if (!variantRows.length) throw new AppError('Selected product option is unavailable.', 404);
    if (variantRows[0].stock_qty < 1) throw new AppError('This size is currently out of stock.', 400);

    const existing = await query(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND variant_id = $2',
      [req.user.id, variantId]
    );
    const desiredQty = Math.min(50, (existing.rows[0]?.quantity || 0) + quantity);
    if (desiredQty > variantRows[0].stock_qty) {
      throw new AppError(`Only ${variantRows[0].stock_qty} unit(s) available in stock.`, 400);
    }

    if (existing.rows.length) {
      await query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [desiredQty, existing.rows[0].id]);
    } else {
      await query(
        'INSERT INTO cart_items (user_id, product_id, variant_id, quantity) VALUES ($1, $2, $3, $4)',
        [req.user.id, productId, variantId, desiredQty]
      );
    }

    res.status(201).json(await fetchUserCart(req.user.id));
  })
);

router.patch(
  '/items/:id',
  validateBody(updateItemSchema),
  asyncHandler(async (req, res) => {
    const { quantity } = req.validatedBody;
    const { rows } = await query(
      `SELECT ci.id, pv.stock_qty
       FROM cart_items ci
       JOIN product_variants pv ON pv.id = ci.variant_id
       WHERE ci.id = $1 AND ci.user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!rows.length) throw new AppError('Cart item not found.', 404);
    if (quantity > rows[0].stock_qty) {
      throw new AppError(`Only ${rows[0].stock_qty} unit(s) available in stock.`, 400);
    }
    await query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [quantity, req.params.id]);
    res.json(await fetchUserCart(req.user.id));
  })
);

router.delete(
  '/items/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json(await fetchUserCart(req.user.id));
  })
);

router.post(
  '/sync',
  validateBody(syncSchema),
  asyncHandler(async (req, res) => {
    const { items } = req.validatedBody;
    await withTransaction(async (tx) => {
      for (const item of items) {
        const vr = await tx.query(
          `SELECT pv.id, pv.stock_qty FROM product_variants pv
           JOIN products p ON p.id = pv.product_id
           WHERE pv.id = $1 AND pv.product_id = $2 AND pv.is_active = TRUE AND p.is_active = TRUE`,
          [item.variantId, item.productId]
        );
        if (!vr.rows.length || vr.rows[0].stock_qty <= 0) continue;

        const existing = await tx.query(
          'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND variant_id = $2',
          [req.user.id, item.variantId]
        );
        const qty = Math.min(vr.rows[0].stock_qty, 50, (existing.rows[0]?.quantity || 0) + item.quantity);
        if (existing.rows.length) {
          await tx.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [qty, existing.rows[0].id]);
        } else {
          await tx.query(
            'INSERT INTO cart_items (user_id, product_id, variant_id, quantity) VALUES ($1, $2, $3, $4)',
            [req.user.id, item.productId, item.variantId, qty]
          );
        }
      }
    });
    res.json(await fetchUserCart(req.user.id));
  })
);

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    res.json(await fetchUserCart(req.user.id));
  })
);

export default router;
