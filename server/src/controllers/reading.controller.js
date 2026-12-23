import { pool } from '../config/database.js';

function formatReading(row) {
  return {
    id: row.id,
    date: row.reading_date,
    slot: row.time_slot,
    value: row.glucose_value,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function handleDatabaseError(error, res, next) {
  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A reading already exists for this date and time slot.'
    });
  }

  if (error.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'Invalid glucose value or time slot.'
    });
  }

  return next(error);
}

export async function createReading(req, res, next) {
  try {
    const { date, slot, value } = req.validatedBody;

    const result = await pool.query(
      `INSERT INTO readings
        (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, date, slot, value]
    );

    res.status(201).json({
      success: true,
      message: 'Reading added successfully.',
      reading: formatReading(result.rows[0])
    });
  } catch (error) {
    handleDatabaseError(error, res, next);
  }
}

export async function getReadings(req, res, next) {
  try {
    const { page, limit, date, from, to, slot, sortBy, sortOrder, search } = req.validatedQuery;
    const offset = (page - 1) * limit;

    const conditions = ['user_id = $1'];
    const values = [req.user.id];

    if (date) {
      values.push(date);
      conditions.push(`reading_date = $${values.length}`);
    }

    if (from) {
      values.push(from);
      conditions.push(`reading_date >= $${values.length}`);
    }

    if (to) {
      values.push(to);
      conditions.push(`reading_date <= $${values.length}`);
    }

    if (slot) {
      values.push(slot);
      conditions.push(`time_slot = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const index = values.length;
      conditions.push(`(
        reading_date::text ILIKE $${index}
        OR time_slot ILIKE $${index}
        OR glucose_value::text ILIKE $${index}
      )`);
    }

    const where = conditions.join(' AND ');
    const orderColumns = {
      date: 'reading_date',
      value: 'glucose_value',
      slot: `CASE time_slot
        WHEN 'morning' THEN 1
        WHEN 'after_breakfast' THEN 2
        WHEN 'after_lunch' THEN 3
        WHEN 'after_dinner' THEN 4
      END`
    };
    const direction = sortOrder === 'asc' ? 'ASC' : 'DESC';
    const orderBy = orderColumns[sortBy] || orderColumns.date;

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`,
      values
    );

    const total = countResult.rows[0].total;

    const summaryResult = await pool.query(
      `SELECT
         COUNT(*)::int AS count,
         ROUND(AVG(glucose_value), 1)::float AS average,
         MAX(glucose_value)::int AS highest,
         MIN(glucose_value)::int AS lowest
       FROM readings WHERE ${where}`,
      values
    );

    const result = await pool.query(
      `SELECT * FROM readings
       WHERE ${where}
       ORDER BY ${orderBy} ${direction},
       reading_date DESC,
       CASE time_slot
         WHEN 'morning' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END
       LIMIT $${values.length + 1}
       OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );

    res.json({
      success: true,
      readings: result.rows.map(formatReading),
      summary: summaryResult.rows[0],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getReadingById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT * FROM readings
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Reading not found.'
      });
    }

    res.json({
      success: true,
      reading: formatReading(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReading(req, res, next) {
  try {
    const { date, slot, value } = req.validatedBody;

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = COALESCE($1, reading_date),
           time_slot = COALESCE($2, time_slot),
           glucose_value = COALESCE($3, glucose_value),
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [date ?? null, slot ?? null, value ?? null,
       req.params.id, req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Reading not found.'
      });
    }

    res.json({
      success: true,
      message: 'Reading updated successfully.',
      reading: formatReading(result.rows[0])
    });
  } catch (error) {
    handleDatabaseError(error, res, next);
  }
}

export async function deleteReading(req, res, next) {
  try {
    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Reading not found.'
      });
    }

    res.json({
      success: true,
      message: 'Reading deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
}
