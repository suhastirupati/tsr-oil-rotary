import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { closeDb, execSql, getDbInfo, initDb, query } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.resolve(__dirname, '../../../database/migrations');

export async function runMigrations() {
  await initDb();
  await execSql(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql') && !f.includes('seed'))
    .sort();

  const { rows } = await query('SELECT version FROM schema_migrations');
  const applied = new Set(rows.map((r) => r.version));

  const ran = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await execSql(sql);
    await query('INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING', [file]);
    ran.push(file);
  }
  return { driver: getDbInfo().driver, ran };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  runMigrations()
    .then((res) => {
      console.log(`[migrate] driver=${res.driver} applied=${res.ran.length ? res.ran.join(', ') : 'none (up to date)'}`);
    })
    .catch((err) => {
      console.error('[migrate] failed:', err);
      process.exitCode = 1;
    })
    .finally(() => closeDb());
}
