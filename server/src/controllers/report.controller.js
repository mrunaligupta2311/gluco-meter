import { pool } from '../config/database.js';

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;

  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function getSummary(rows) {
  const values = rows.map((row) => Number(row.glucose_value));

  if (!values.length) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0
    };
  }

  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Number(
      (values.reduce((sum, value) => sum + value, 0) / values.length)
        .toFixed(1)
    ),
    count: values.length
  };
}

async function generateReport(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT id, reading_date::text AS date,
            time_slot AS slot, glucose_value
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3
     ORDER BY reading_date ASC,
       CASE time_slot
         WHEN 'morning' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END`,
    [userId, startDate, endDate]
  );

  const readings = result.rows.map((row) => ({
    id: row.id,
    date: row.date,
    slot: row.slot,
    value: Number(row.glucose_value)
  }));

  return {
    startDate,
    endDate,
    summary: getSummary(result.rows),
    readings
  };
}

export async function getDailyReport(req, res, next) {
  try {
    const date = req.validatedQuery.date;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid date in YYYY-MM-DD format is required.'
      });
    }

    const report = await generateReport(req.user.id, date, date);

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
}

export async function getMonthToDateReport(req, res, next) {
  try {
    const date = req.validatedQuery.date;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid date in YYYY-MM-DD format is required.'
      });
    }

    const startDate = `${date.slice(0, 7)}-01`;

    const report = await generateReport(
      req.user.id,
      startDate,
      date
    );

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
}

export async function getMonthlyReport(req, res, next) {
  try {
    const month = req.validatedQuery.month;

    let startDate;
    let endDate;

    if (month === undefined) {
      const indiaParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit'
      }).formatToParts(new Date());

      const indiaDate = Object.fromEntries(
        indiaParts.map(({ type, value }) => [type, value])
      );

      const currentYear = Number(indiaDate.year);
      const currentMonth = Number(indiaDate.month);
      const previousMonth = new Date(
        Date.UTC(currentYear, currentMonth - 2, 1)
      );

      const year = previousMonth.getUTCFullYear();
      const monthNumber = String(
        previousMonth.getUTCMonth() + 1
      ).padStart(2, '0');

      startDate = `${year}-${monthNumber}-01`;

      const lastDay = new Date(
        Date.UTC(year, previousMonth.getUTCMonth() + 1, 0)
      ).getUTCDate();

      endDate = `${year}-${monthNumber}-${String(lastDay).padStart(2, '0')}`;
    } else {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({
          success: false,
          message: 'Month must use YYYY-MM format.'
        });
      }

      const [year, monthNumber] = month.split('-').map(Number);

      if (monthNumber < 1 || monthNumber > 12) {
        return res.status(400).json({
          success: false,
          message: 'Invalid month.'
        });
      }

      startDate = `${month}-01`;

      const lastDay = new Date(
        Date.UTC(year, monthNumber, 0)
      ).getUTCDate();

      endDate = `${month}-${String(lastDay).padStart(2, '0')}`;
    }

    const report = await generateReport(
      req.user.id,
      startDate,
      endDate
    );

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
}

export async function getDashboardSummary(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*)::int AS count,
         MAX(glucose_value)::int AS highest,
         MIN(glucose_value)::int AS lowest,
         ROUND(AVG(glucose_value), 1)::float AS average
       FROM readings
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json({
      success: true,
      summary: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function getWeeklyTrend(req, res, next) {
  try {
    const result = await pool.query(
      `WITH date_series AS (
         SELECT generate_series(
           (NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '6 days',
           (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
           INTERVAL '1 day'
         )::date AS reading_date
       ),
       daily_readings AS (
         SELECT
           reading_date,
           ROUND(AVG(glucose_value), 1)::float AS average,
           COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
           AND reading_date >= (NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '6 days'
           AND reading_date <= (NOW() AT TIME ZONE 'Asia/Kolkata')::date
         GROUP BY reading_date
       )
       SELECT
         date_series.reading_date::text AS date,
         daily_readings.average,
         COALESCE(daily_readings.count, 0)::int AS count
       FROM date_series
       LEFT JOIN daily_readings
         ON daily_readings.reading_date = date_series.reading_date
       ORDER BY date_series.reading_date ASC`,
      [req.user.id]
    );

    res.json({
      success: true,
      trend: result.rows
    });
  } catch (error) {
    next(error);
  }
}


export async function getAnalyticsReport(req, res, next) {
  try {
    const { from, to } = req.query;

    if (!isValidDate(from) || !isValidDate(to) || from > to) {
      return res.status(400).json({
        success: false,
        message: 'Valid from and to dates are required.'
      });
    }

    const start = new Date(`${from}T00:00:00Z`);
    const end = new Date(`${to}T00:00:00Z`);
    const days = Math.round((end - start) / 86400000);

    if (days > 365) {
      return res.status(400).json({
        success: false,
        message: 'Date range cannot exceed 366 days.'
      });
    }

    const userId = req.user.id;

    const [summaryResult, trendResult, slotResult, readingsResult] =
      await Promise.all([
        pool.query(
          `SELECT
             COUNT(*)::int AS count,
             MAX(glucose_value)::int AS highest,
             MIN(glucose_value)::int AS lowest,
             ROUND(AVG(glucose_value), 1)::float AS average
           FROM readings
           WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3`,
          [userId, from, to]
        ),

        pool.query(
          `SELECT
             reading_date::text AS date,
             ROUND(AVG(glucose_value), 1)::float AS average,
             MAX(glucose_value)::int AS highest,
             MIN(glucose_value)::int AS lowest,
             COUNT(*)::int AS count
           FROM readings
           WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3
           GROUP BY reading_date
           ORDER BY reading_date ASC`,
          [userId, from, to]
        ),

        pool.query(
          `SELECT
             time_slot AS slot,
             COUNT(*)::int AS count,
             ROUND(AVG(glucose_value), 1)::float AS average,
             MAX(glucose_value)::int AS highest,
             MIN(glucose_value)::int AS lowest
           FROM readings
           WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3
           GROUP BY time_slot
           ORDER BY CASE time_slot
             WHEN 'morning' THEN 1
             WHEN 'after_breakfast' THEN 2
             WHEN 'after_lunch' THEN 3
             WHEN 'after_dinner' THEN 4
           END`,
          [userId, from, to]
        ),

        pool.query(
          `SELECT
             id,
             reading_date::text AS date,
             time_slot AS slot,
             glucose_value AS value
           FROM readings
           WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3
           ORDER BY reading_date DESC,
             CASE time_slot
               WHEN 'morning' THEN 1
               WHEN 'after_breakfast' THEN 2
               WHEN 'after_lunch' THEN 3
               WHEN 'after_dinner' THEN 4
             END
           LIMIT 500`,
          [userId, from, to]
        )
      ]);

    res.json({
      success: true,
      report: {
        from,
        to,
        summary: summaryResult.rows[0],
        trend: trendResult.rows,
        slots: slotResult.rows,
        readings: readingsResult.rows.map(row => ({
          ...row,
          value: Number(row.value)
        }))
      }
    });
  } catch (error) {
    next(error);
  }
}
