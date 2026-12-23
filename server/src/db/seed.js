import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';

const email = 'demo@Sweety.local';
const password = 'GlucoDemo@2026';
const name = 'Demo User';

const slots = [
  ['morning', 105],
  ['after_breakfast', 142],
  ['after_lunch', 135],
  ['after_dinner', 128]
];

function getIndiaDate(daysAgo = 0) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata'
  }).format(new Date());

  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - daysAgo);

  return date.toISOString().slice(0, 10);
}

try {
  const passwordHash = await bcrypt.hash(
    password,
    Number(process.env.BCRYPT_ROUNDS || 12)
  );

  const userResult = await pool.query(
    `INSERT INTO users (name, email, password_hash, email_verified_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [name, email, passwordHash]
  );

  const existingUser = userResult.rows[0]
    ? userResult.rows[0]
    : (await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      )).rows[0];

  if (!existingUser) {
    throw new Error('Unable to create or find demo user.');
  }

  const userId = existingUser.id;
  let inserted = 0;

  for (let day = 0; day < 7; day++) {
    const date = getIndiaDate(day);

    for (const [slot, baseValue] of slots) {
      const variation = ((day * 7 + slots.findIndex(
        ([item]) => item === slot
      )) % 9) - 4;

      const result = await pool.query(
        `INSERT INTO readings
          (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO NOTHING
         RETURNING id`,
        [userId, date, slot, baseValue + variation]
      );

      inserted += result.rowCount;
    }
  }

  const count = await pool.query(
    'SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1',
    [userId]
  );

  console.log('\n========== SEED SUCCESS ==========');
  console.log('Demo account:', email);
  console.log('Demo password:', password);
  console.log('New readings inserted:', inserted);
  console.log('Total demo readings:', count.rows[0].total);
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
