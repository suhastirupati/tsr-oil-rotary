import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import { comparePassword, hashPassword, signToken } from '../utils/crypto.js';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
});

function sanitizeUser(row) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone || '',
    role: row.role,
    createdAt: row.created_at,
  };
}

router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { fullName, email, phone, password } = req.validatedBody;
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (existing.rows.length > 0) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await hashPassword(password);
    const { rows } = await query(
      `INSERT INTO users (email, password_hash, full_name, phone, role)
       VALUES ($1, $2, $3, $4, 'customer')
       RETURNING id, email, full_name, phone, role, created_at`,
      [email, passwordHash, fullName, phone || null]
    );

    const user = rows[0];
    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  })
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validatedBody;
    const { rows } = await query(
      `SELECT id, email, password_hash, full_name, phone, role, is_active, created_at
       FROM users WHERE LOWER(email) = LOWER($1)`,
      [email]
    );
    const user = rows[0];
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }
    if (!user.is_active) {
      throw new AppError('This account has been deactivated. Please contact support.', 403);
    }

    const match = await comparePassword(password, user.password_hash);
    if (!match) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  })
);

router.patch(
  '/me',
  requireAuth,
  validateBody(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const { fullName, phone } = req.validatedBody;
    const { rows } = await query(
      `UPDATE users SET full_name = $1, phone = $2
       WHERE id = $3
       RETURNING id, email, full_name, phone, role, created_at`,
      [fullName, phone || null, req.user.id]
    );
    res.json({ user: sanitizeUser(rows[0]) });
  })
);

router.post(
  '/change-password',
  requireAuth,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.validatedBody;
    const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const match = await comparePassword(currentPassword, rows[0].password_hash);
    if (!match) {
      throw new AppError('Current password is incorrect.', 400);
    }
    const newHash = await hashPassword(newPassword);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.user.id]);
    res.json({ message: 'Password updated successfully.' });
  })
);

export default router;
