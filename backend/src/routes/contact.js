import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
});

router.post(
  '/',
  validateBody(contactSchema),
  asyncHandler(async (req, res) => {
    const { name, email, phone, subject, message } = req.validatedBody;
    const { rows } = await query(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      [name, email, phone || null, subject, message]
    );
    res.status(201).json({
      id: rows[0].id,
      message: 'Thank you for reaching out! Our team will respond within 24 hours.',
    });
  })
);

export default router;
