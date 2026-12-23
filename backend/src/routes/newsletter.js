import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const subscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

router.post(
  '/',
  validateBody(subscribeSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.validatedBody;
    await query(
      `INSERT INTO newsletter_subscribers (email, is_active)
       VALUES ($1, TRUE)
       ON CONFLICT (email) DO UPDATE SET is_active = TRUE`,
      [email]
    );
    res.status(201).json({
      message: 'Welcome to TSR Oil Rotary! Use code PURE10 for 10% off your first order.',
    });
  })
);

export default router;
