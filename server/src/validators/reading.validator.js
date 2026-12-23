import { z } from 'zod';

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  }, 'Invalid calendar date.')
  .refine((value) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const today = Object.fromEntries(
      parts.map(({ type, value }) => [type, value])
    );

    const indiaDate = `${today.year}-${today.month}-${today.day}`;
    return value <= indiaDate;
  }, 'Future dates are not allowed.');

const slotSchema = z.enum([
  'morning',
  'after_breakfast',
  'after_lunch',
  'after_dinner'
]);

export const createReadingSchema = z.object({
  date: dateSchema,
  slot: slotSchema,
  value: z.coerce.number().int().min(40).max(600)
});

export const updateReadingSchema = z.object({
  date: dateSchema.optional(),
  slot: slotSchema.optional(),
  search: z.string().trim().max(100).optional(),
  value: z.coerce.number().int().min(40).max(600).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field is required.' }
);

const queryDateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  }, 'Invalid calendar date.');

export const readingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  date: queryDateSchema.optional(),
  from: queryDateSchema.optional(),
  to: queryDateSchema.optional(),
  slot: slotSchema.optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(['date', 'value', 'slot']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
}).refine(
  (data) => !(data.from && data.to) || data.from <= data.to,
  { message: 'From date cannot be after to date.', path: ['from'] }
).refine(
  (data) => !data.date || (!data.from && !data.to),
  { message: 'Use either date or date range, not both.', path: ['date'] }
);
