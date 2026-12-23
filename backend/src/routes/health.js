import { Router } from 'express';
import { getDbInfo, query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    await query('SELECT 1');
    const db = getDbInfo();
    res.json({
      status: 'ok',
      service: 'TSR Oil Rotary API',
      database: db.driver,
      timestamp: new Date().toISOString(),
    });
  })
);

export default router;
