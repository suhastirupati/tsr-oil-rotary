import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/index.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import { generateOrderNumber } from '../utils/crypto.js';
import { calculateOrderTotals, round2 } from '../utils/pricing.js';

const router = Router();

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Recipient name is required.').max(100),
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  phone: z.string().trim().min(8, 'Valid phone number is required.').max(20),
  line1: z.string().trim().min(4, 'Street address is required.').max(200),
  line2: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required.').max(80),
  state: z.string().trim().min(2, 'State is required.').max(80),
  postalCode: z.string().trim().min(4, 'PIN/Postal code is required.').max(12),
  country: z.string().trim().min(2).max(60).default('India'),
});

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Your cart is empty.')
    .max(50),
  shippingAddress: shippingAddressSchema,
  paymentMethod: z.enum(['cod', 'upi', 'card_demo']),
  paymentReference: z.string().trim().max(120).optional().or(z.literal('')),
  couponCode: z.string().trim().max(40).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

function formatOrder(o, items = []) {
  return {
    id: o.id,
    orderNumber: o.order_number,
    userId: o.user_id,
    status: o.status,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    paymentReference: o.payment_reference || '',
    subtotal: Number(o.subtotal),
    discountAmount: Number(o.discount_amount),
    shippingFee: Number(o.shipping_fee),
    taxAmount: Number(o.tax_amount),
    totalAmount: Number(o.total_amount),
    couponCode: o.coupon_code || null,
    shippingAddress: o.shipping_address,
    notes: o.notes || '',
    items: items.map((i) => ({
      id: i.id,
      productId: i.product_id,
      variantId: i.variant_id,
      productName: i.product_name,
      variantLabel: i.variant_label,
      sku: i.sku,
      imageUrl: i.image_url,
      unitPrice: Number(i.unit_price),
      quantity: i.quantity,
      lineTotal: Number(i.line_total),
    })),
    createdAt: o.created_at,
    updatedAt: o.updated_at,
  };
}

router.post(
  '/',
  optionalAuth,
  validateBody(createOrderSchema),
  asyncHandler(async (req, res) => {
    const { items, shippingAddress, paymentMethod, paymentReference, couponCode, notes } = req.validatedBody;

    const orderResult = await withTransaction(async (tx) => {
      // Aggregate duplicate variant lines defensively
      const qtyByVariant = new Map();
      for (const item of items) {
        qtyByVariant.set(item.variantId, (qtyByVariant.get(item.variantId) || 0) + item.quantity);
      }

      const pricedItems = [];
      for (const [variantId, qty] of qtyByVariant.entries()) {
        const { rows } = await tx.query(
          `SELECT pv.id AS variant_id, pv.product_id, pv.label, pv.sku, pv.price, pv.stock_qty, pv.is_active AS v_active,
                  p.name AS product_name, p.image_url, p.is_active AS p_active
           FROM product_variants pv
           JOIN products p ON p.id = pv.product_id
           WHERE pv.id = $1
           FOR UPDATE OF pv`,
          [variantId]
        );

        const row = rows[0];
        if (!row || !row.v_active || !row.p_active) {
          throw new AppError('One of the items in your cart is no longer available.', 400);
        }
        if (row.stock_qty < qty) {
          throw new AppError(
            `Insufficient stock for ${row.product_name} (${row.label}). Only ${row.stock_qty} left.`,
            400
          );
        }

        const unitPrice = Number(row.price);
        pricedItems.push({
          product_id: row.product_id,
          variant_id: row.variant_id,
          product_name: row.product_name,
          variant_label: row.label,
          sku: row.sku,
          image_url: row.image_url,
          unit_price: unitPrice,
          quantity: qty,
          line_total: round2(unitPrice * qty),
        });
      }

      let couponRow = null;
      if (couponCode) {
        const cr = await tx.query('SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) FOR UPDATE', [couponCode]);
        if (!cr.rows.length) throw new AppError('Coupon code not found.', 400);
        couponRow = cr.rows[0];
      }

      const totals = calculateOrderTotals(pricedItems, couponRow);
      if (couponRow && !totals.couponResult?.valid) {
        throw new AppError(totals.couponResult?.reason || 'Coupon cannot be applied.', 400);
      }

      // Payment status: COD stays pending; UPI with ref or card demo is marked paid (transparently labelled demo where applicable)
      const paymentStatus = paymentMethod === 'cod' ? 'pending' : paymentMethod === 'upi' ? 'pending' : 'paid';
      const initialStatus = paymentMethod === 'card_demo' ? 'confirmed' : 'pending';
      const orderNumber = generateOrderNumber();

      const { rows: insertedOrders } = await tx.query(
        `INSERT INTO orders (
           order_number, user_id, status, payment_method, payment_status, payment_reference,
           subtotal, discount_amount, shipping_fee, tax_amount, total_amount, coupon_code,
           shipping_address, notes
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14)
         RETURNING *`,
        [
          orderNumber,
          req.user?.id || null,
          initialStatus,
          paymentMethod,
          paymentStatus,
          paymentReference || null,
          totals.subtotal,
          totals.discountAmount,
          totals.shippingFee,
          totals.taxAmount,
          totals.totalAmount,
          couponRow ? couponRow.code : null,
          JSON.stringify(shippingAddress),
          notes || null,
        ]
      );

      const order = insertedOrders[0];
      const insertedItems = [];

      for (const item of pricedItems) {
        const { rows: oiRows } = await tx.query(
          `INSERT INTO order_items (
             order_id, product_id, variant_id, product_name, variant_label, sku, image_url, unit_price, quantity, line_total
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           RETURNING *`,
          [
            order.id,
            item.product_id,
            item.variant_id,
            item.product_name,
            item.variant_label,
            item.sku,
            item.image_url,
            item.unit_price,
            item.quantity,
            item.line_total,
          ]
        );
        insertedItems.push(oiRows[0]);

        await tx.query('UPDATE product_variants SET stock_qty = stock_qty - $1 WHERE id = $2', [
          item.quantity,
          item.variant_id,
        ]);
      }

      if (couponRow) {
        await tx.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [couponRow.id]);
      }

      if (req.user) {
        await tx.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
      }

      return formatOrder(order, insertedItems);
    });

    res.status(201).json({ order: orderResult });
  })
);

router.get(
  '/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows: orders } = await query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    if (!orders.length) return res.json({ orders: [] });

    const orderIds = orders.map((o) => o.id);
    const { rows: items } = await query(
      'SELECT * FROM order_items WHERE order_id = ANY($1::uuid[]) ORDER BY id ASC',
      [orderIds]
    );
    const byOrder = new Map();
    for (const item of items) {
      if (!byOrder.has(item.order_id)) byOrder.set(item.order_id, []);
      byOrder.get(item.order_id).push(item);
    }

    res.json({
      orders: orders.map((o) => formatOrder(o, byOrder.get(o.id) || [])),
    });
  })
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    const order = rows[0];
    if (!order) throw new AppError('Order not found.', 404);
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You do not have permission to view this order.', 403);
    }
    const { rows: items } = await query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
    res.json({ order: formatOrder(order, items) });
  })
);

router.post(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    const cancelled = await withTransaction(async (tx) => {
      const { rows } = await tx.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [req.params.id]);
      const order = rows[0];
      if (!order) throw new AppError('Order not found.', 404);
      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('Permission denied.', 403);
      }
      if (!['pending', 'confirmed'].includes(order.status)) {
        throw new AppError('Only pending or confirmed orders can be cancelled.', 400);
      }

      const { rows: items } = await tx.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
      for (const item of items) {
        if (item.variant_id) {
          await tx.query('UPDATE product_variants SET stock_qty = stock_qty + $1 WHERE id = $2', [
            item.quantity,
            item.variant_id,
          ]);
        }
      }

      const { rows: updated } = await tx.query(
        `UPDATE orders
         SET status = 'cancelled',
             payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END
         WHERE id = $1
         RETURNING *`,
        [order.id]
      );
      return formatOrder(updated[0], items);
    });

    res.json({ order: cancelled });
  })
);

export default router;
