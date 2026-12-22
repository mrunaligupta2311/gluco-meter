import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createReadingSchema,
  updateReadingSchema,
  readingQuerySchema
} from './reading.validator.js';

describe('Reading schemas', () => {
  it('accepts valid readings', () => {
    assert.equal(createReadingSchema.safeParse({
      date: '2026-12-20',
      slot: 'morning',
      value: 110
    }).success, true);
  });

  it('rejects values outside 40–600', () => {
    for (const value of [39, 601, 100.5]) {
      assert.equal(createReadingSchema.safeParse({
        date: '2026-12-20',
        slot: 'morning',
        value
      }).success, false);
    }
  });

  it('rejects invalid slots and calendar dates', () => {
    assert.equal(createReadingSchema.safeParse({
      date: '2026-12-20',
      slot: 'night',
      value: 110
    }).success, false);

    assert.equal(createReadingSchema.safeParse({
      date: '2026-02-30',
      slot: 'morning',
      value: 110
    }).success, false);
  });

  it('rejects future dates', () => {
    assert.equal(createReadingSchema.safeParse({
      date: '2099-01-01',
      slot: 'morning',
      value: 110
    }).success, false);
  });

  it('rejects empty updates', () => {
    assert.equal(updateReadingSchema.safeParse({}).success, false);
  });

  it('applies pagination defaults and validates ranges', () => {
    const result = readingQuerySchema.safeParse({});
    assert.equal(result.success, true);
    assert.equal(result.data.page, 1);
    assert.equal(result.data.limit, 20);

    assert.equal(readingQuerySchema.safeParse({
      page: 0
    }).success, false);
  });

  it('rejects conflicting date filters', () => {
    assert.equal(readingQuerySchema.safeParse({
      date: '2026-12-20',
      from: '2026-12-01'
    }).success, false);
  });
});
