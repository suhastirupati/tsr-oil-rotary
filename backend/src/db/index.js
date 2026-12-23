import fs from 'fs';
import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

let pool = null;
let pglite = null;
let activeDriver = null;
let initPromise = null;

async function connect() {
  if (env.databaseUrl) {
    const sslConfig = env.databaseSsl ? { rejectUnauthorized: false } : false;
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: sslConfig,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
    await pool.query('SELECT 1');
    activeDriver = 'postgres';
    return { driver: activeDriver };
  }

  if (!env.allowEmbeddedPg) {
    throw new Error('No DATABASE_URL configured and embedded PostgreSQL fallback is disabled.');
  }

  const { PGlite } = await import('@electric-sql/pglite');
  fs.mkdirSync(env.pgliteDataDir, { recursive: true });
  pglite = new PGlite(env.pgliteDataDir);
  await pglite.waitReady;
  await pglite.query('SELECT 1');
  activeDriver = 'pglite';
  return { driver: activeDriver };
}

export async function initDb() {
  if (activeDriver) return { driver: activeDriver };
  if (!initPromise) {
    initPromise = connect().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export async function query(text, params = []) {
  await initDb();
  if (activeDriver === 'postgres') {
    return pool.query(text, params);
  }
  return pglite.query(text, params);
}

export async function execSql(sql) {
  await initDb();
  if (activeDriver === 'postgres') {
    return pool.query(sql);
  }
  return pglite.exec(sql);
}

export async function withTransaction(fn) {
  await initDb();
  if (activeDriver === 'postgres') {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn({ query: (text, params = []) => client.query(text, params) });
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  return pglite.transaction(async (tx) => {
    return fn({ query: (text, params = []) => tx.query(text, params) });
  });
}

export function getDbInfo() {
  return {
    driver: activeDriver || (env.databaseUrl ? 'postgres' : 'pglite'),
    isSupabaseOrExternal: activeDriver === 'postgres',
    connected: Boolean(activeDriver),
  };
}

export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
  if (pglite) {
    await pglite.close();
    pglite = null;
  }
  activeDriver = null;
  initPromise = null;
}
