import { z } from 'zod';

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  }, 'Invalid calendar date.');

const monthSchema = z.string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must use YYYY-MM format.');

export const reportDateQuerySchema = z.object({
  date: dateSchema
});

export const reportMonthQuerySchema = z.object({
  month: monthSchema.optional()
});
