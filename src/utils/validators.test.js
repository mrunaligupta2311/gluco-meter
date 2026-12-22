import { describe, it, expect } from 'vitest';
import { validators, validateReading } from './validators';
import { getTodayIndia } from './dateUtils';

describe('Input validators', () => {
  it('validates required values', () => {
    expect(validators.required('hello')).toBe(true);
    expect(validators.required('  ')).toBe(false);
  });

  it('validates email addresses', () => {
    expect(validators.email('user@example.com')).toBe(true);
    expect(validators.email('invalid-email')).toBe(false);
  });

  it('requires passwords of at least 8 characters', () => {
    expect(validators.password('password123')).toBe(true);
    expect(validators.password('short')).toBe(false);
  });

  it('accepts glucose integers from 40 to 600', () => {
    expect(validators.glucose(40)).toBe(true);
    expect(validators.glucose(600)).toBe(true);
    expect(validators.glucose(39)).toBe(false);
    expect(validators.glucose(601)).toBe(false);
    expect(validators.glucose(100.5)).toBe(false);
  });

  it('rejects future dates', () => {
    expect(validators.futureDate('2099-01-01')).toBe(false);
    expect(validators.futureDate(getTodayIndia())).toBe(true);
  });
});

describe('Reading validation', () => {
  const validReading = {
    date: getTodayIndia(),
    slot: 'morning',
    value: 110
  };

  it('accepts a valid reading', () => {
    expect(validateReading(validReading).isValid).toBe(true);
  });

  it('rejects missing date and invalid glucose', () => {
    const result = validateReading({
      date: '',
      slot: 'morning',
      value: 700
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.date).toBeTruthy();
    expect(result.errors.value).toBeTruthy();
  });

  it('rejects duplicate time slots', () => {
    const result = validateReading(validReading, [
      { id: '1', date: validReading.date, slot: 'morning' }
    ]);
    expect(result.isValid).toBe(false);
    expect(result.errors.slot).toBeTruthy();
  });

  it('rejects more than four readings per day', () => {
    const existing = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner']
      .map((slot, index) => ({
        id: String(index + 1),
        date: validReading.date,
        slot
      }));

    const result = validateReading({
      ...validReading,
      slot: 'morning'
    }, existing);

    expect(result.isValid).toBe(false);
    expect(result.errors.date).toBeTruthy();
  });

  it('allows editing without counting the current reading as a duplicate', () => {
    const result = validateReading(validReading, [
      { id: '1', date: validReading.date, slot: 'morning' }
    ], '1');

    expect(result.isValid).toBe(true);
  });
});
