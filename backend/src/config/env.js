import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const rawClientUrls = process.env.CLIENT_URL || 'http://localhost:5173';
const clientUrls = rawClientUrls
  .split(',')
  .map((u) => u.trim().replace(/\/$/, ''))
  .filter(Boolean);

const jwtSecret = process.env.JWT_SECRET || (isProd ? '' : 'tsr-dev-only-jwt-secret-change-in-production-2026');

if (isProd && (!jwtSecret || jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
}

if (isProd && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL (Supabase PostgreSQL connection string) is required in production.');
}

export const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientUrls,
  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: process.env.DATABASE_SSL !== 'false',
  allowEmbeddedPg: !isProd && process.env.ALLOW_EMBEDDED_PG !== 'false',
  pgliteDataDir: path.resolve(__dirname, '../../.pglite-data'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@tsroilrotary.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeMe@TSR2026',
  adminName: process.env.ADMIN_NAME || 'TSR Admin',
  uploadDir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
};
