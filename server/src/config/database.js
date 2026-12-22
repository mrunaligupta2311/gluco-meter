import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

function createPoolOptions(connectionString, max = 10) {
  const url = new URL(connectionString);
  const hostname = url.hostname.toLowerCase();

  const isLocalDatabase = [
    'localhost',
    '127.0.0.1',
    'db'
  ].includes(hostname);

  // SSL mode is configured explicitly for predictable pg behavior.
  url.searchParams.delete('sslmode');

  return {
    connectionString: url.toString(),
    ssl: isLocalDatabase ? false : { rejectUnauthorized: true },
    max,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000
  };
}

export const pool = new Pool(
  createPoolOptions(env.DATABASE_URL, 10)
);

export const directPool = new Pool(
  createPoolOptions(env.DIRECT_URL, 2)
);

pool.on('error', (error) => {
  console.error('Pooled PostgreSQL error:', error.message);
});

directPool.on('error', (error) => {
  console.error('Direct PostgreSQL error:', error.message);
});

export async function checkDatabaseConnection() {
  const result = await pool.query('SELECT NOW() AS current_time');
  return result.rows[0];
}
