import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config } from './config.js';

const { Pool, Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function quoteIdent(name) {
  return `"${String(name).replaceAll('"', '""')}"`;
}

export const pool = new Pool({
  host: config.pg.host,
  port: config.pg.port,
  user: config.pg.user,
  password: config.pg.password,
  database: config.pg.database,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

/**
 * Turns a low-level connection error into a sentence that says how to fix it.
 * (The raw driver text, e.g. "SASL: SCRAM-SERVER-FIRST-MESSAGE: client password
 * must be a string", means nothing to someone setting the app up.)
 */
export function describeDbError(err) {
  const raw = String(err?.message || err || 'Unknown error');
  const code = err?.code || err?.errors?.[0]?.code || '';
  const where = `${config.pg.host}:${config.pg.port}`;
  const user = config.pg.user;

  if (!config.pg.password && /SASL|password must be a|password authentication failed/i.test(raw)) {
    return `PGPASSWORD in .env is empty, but PostgreSQL at ${where} requires a password. Put the password of the "${user}" user in .env, then restart the API server.`;
  }
  if (code === '28P01' || /password authentication failed/i.test(raw)) {
    return `PostgreSQL at ${where} rejected the password for user "${user}". Check PGUSER and PGPASSWORD in .env, then restart the API server.`;
  }
  if (code === '28000' || /role ".*" does not exist/i.test(raw)) {
    return `PostgreSQL at ${where} has no user named "${user}". Check PGUSER in .env, then restart the API server.`;
  }
  if (code === 'ECONNREFUSED') {
    return `Nothing is accepting connections at ${where}. Start the PostgreSQL service, or fix PGHOST and PGPORT in .env.`;
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return `The database host "${config.pg.host}" could not be found. Check PGHOST in .env, then restart the API server.`;
  }
  if (/timeout/i.test(raw)) {
    return `PostgreSQL at ${where} did not answer within 5 seconds. Check that the PostgreSQL service is running.`;
  }
  return raw;
}

/**
 * Ensures the target database exists and all schema tables/indexes are created.
 */
export async function initDatabase() {
  const adminClient = new Client({
    host: config.pg.host,
    port: config.pg.port,
    user: config.pg.user,
    password: config.pg.password,
    database: 'postgres',
    connectionTimeoutMillis: 5_000,
  });

  await adminClient.connect();
  try {
    const check = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [config.pg.database],
    );
    if (check.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${quoteIdent(config.pg.database)}`);
      console.log(`[DB] Created database "${config.pg.database}"`);
    }
  } finally {
    await adminClient.end();
  }

  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schemaSql);
  console.log(
    `[DB] Connected to PostgreSQL ${config.pg.host}:${config.pg.port}/${config.pg.database} and verified schema.`,
  );
}
