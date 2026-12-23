import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import { evaluateCoupon } from '../utils/pricing.js';

const router = Router();

const validateCouponSchema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotal: z.number().min(0),
});

router.post(
  '/validate',
  validateBody(validateCouponSchema),
  asyncHandler(async (req, res) => {
    const { code, subtotal } = req.validatedBody;
    const { rows } = await query('SELECT * FROM coupons WHERE UPPER(code) = UPPER($1)', [code]);
    if (!rows.length) {
      throw new AppError('Coupon code not found.', 404);
    }
    const result = evaluateCoupon(rows[0], subtotal);
    if (!result.valid) {
      throw new AppError(result.reason, 400);
    }
    res.json({ coupon: result });
  })
);

export default router;
