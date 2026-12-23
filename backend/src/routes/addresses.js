import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(20),
  line1: z.string().trim().min(4).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(12),
  country: z.string().trim().min(2).max(60).default('India'),
  isDefault: z.boolean().optional().default(false),
});

function formatAddress(r) {
  return {
    id: r.id,
    label: r.label,
    fullName: r.full_name,
    phone: r.phone,
    line1: r.line1,
    line2: r.line2 || '',
    city: r.city,
    state: r.state,
    postalCode: r.postal_code,
    country: r.country,
    isDefault: r.is_default,
    createdAt: r.created_at,
  };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    res.json({ addresses: rows.map(formatAddress) });
  })
);

router.post(
  '/',
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    const a = req.validatedBody;
    const saved = await withTransaction(async (tx) => {
      if (a.isDefault) {
        await tx.query('UPDATE addresses SET is_default = FALSE WHERE user_id = $1', [req.user.id]);
      }
      const { rows } = await tx.query(
        `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         RETURNING *`,
        [req.user.id, a.label, a.fullName, a.phone, a.line1, a.line2 || null, a.city, a.state, a.postalCode, a.country, Boolean(a.isDefault)]
      );
      return rows[0];
    });
    res.status(201).json({ address: formatAddress(saved) });
  })
);

router.patch(
  '/:id',
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    const a = req.validatedBody;
    const updated = await withTransaction(async (tx) => {
      const check = await tx.query('SELECT id FROM addresses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
      if (!check.rows.length) throw new AppError('Address not found.', 404);
      if (a.isDefault) {
        await tx.query('UPDATE addresses SET is_default = FALSE WHERE user_id = $1', [req.user.id]);
      }
      const { rows } = await tx.query(
        `UPDATE addresses
         SET label=$1, full_name=$2, phone=$3, line1=$4, line2=$5, city=$6, state=$7, postal_code=$8, country=$9, is_default=$10
         WHERE id=$11 AND user_id=$12
         RETURNING *`,
        [a.label, a.fullName, a.phone, a.line1, a.line2 || null, a.city, a.state, a.postalCode, a.country, Boolean(a.isDefault), req.params.id, req.user.id]
      );
      return rows[0];
    });
    res.json({ address: formatAddress(updated) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id', [
      req.params.id,
      req.user.id,
    ]);
    if (!result.rows.length) throw new AppError('Address not found.', 404);
    res.json({ message: 'Address removed.' });
  })
);

export default router;
