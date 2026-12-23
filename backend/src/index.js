import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDb, getDbInfo, query } from './db/index.js';
import { runMigrations } from './db/migrate.js';
import { runSeed } from './db/seed.js';

async function bootstrap() {
  const migrationResult = await runMigrations();
  console.log(
    `[db] connected via ${migrationResult.driver} (${migrationResult.ran.length ? `migrated: ${migrationResult.ran.join(', ')}` : 'schema up to date'})`
  );

  // Auto-seed once when connected to a brand-new empty database (zero categories and zero users)
  const [{ rows: catCount }, { rows: userCount }] = await Promise.all([
    query('SELECT COUNT(*)::int AS count FROM categories'),
    query('SELECT COUNT(*)::int AS count FROM users'),
  ]);
  if (catCount[0].count === 0 && userCount[0].count === 0 && process.env.AUTO_SEED_IF_EMPTY !== 'false') {
    await runSeed();
    console.log(`[db] seeded initial TSR Oil Rotary catalog (${env.nodeEnv})`);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[server] TSR Oil Rotary API listening on http://localhost:${env.port} (${env.nodeEnv}, db=${getDbInfo().driver})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[server] startup failed:', err);
  process.exit(1);
});
