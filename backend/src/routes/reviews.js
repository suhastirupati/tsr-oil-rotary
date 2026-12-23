import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/featured',
  asyncHandler(async (_req, res) => {
    const { rows } = await query(
      `SELECT r.id, r.author_name, r.rating, r.title, r.body, r.is_verified_purchase, r.created_at,
              p.name AS product_name, p.slug AS product_slug
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.is_approved = TRUE AND r.is_featured = TRUE
       ORDER BY r.created_at DESC
       LIMIT 6`
    );
    res.json({
      reviews: rows.map((r) => ({
        id: r.id,
        authorName: r.author_name,
        rating: r.rating,
        title: r.title,
        body: r.body,
        isVerifiedPurchase: r.is_verified_purchase,
        productName: r.product_name,
        productSlug: r.product_slug,
        createdAt: r.created_at,
      })),
    });
  })
);

export default router;
