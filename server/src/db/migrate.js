import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { directPool } from '../config/database.js';

try {
  await directPool.query('CREATE EXTENSION IF NOT EXISTS pgcrypto');

  const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));
  const schema = await readFile(schemaPath, 'utf8');

  await directPool.query(schema);

  console.log('Database migration completed successfully.');
} catch (error) {
  console.error('Database migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await directPool.end();
}
