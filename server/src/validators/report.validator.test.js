import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  reportDateQuerySchema,
  reportMonthQuerySchema
} from './report.validator.js';

describe('Report query schemas', () => {
  it('accepts valid report dates', () => {
    assert.equal(reportDateQuerySchema.safeParse({
      date: '2026-12-20'
    }).success, true);
  });

  it('rejects invalid calendar dates', () => {
    assert.equal(reportDateQuerySchema.safeParse({
      date: '2026-02-30'
    }).success, false);
  });

  it('accepts valid month filters', () => {
    assert.equal(reportMonthQuerySchema.safeParse({
      month: '2026-11'
    }).success, true);
  });

  it('rejects invalid month formats', () => {
    assert.equal(reportMonthQuerySchema.safeParse({
      month: '2026-13'
    }).success, false);
  });

  it('allows omitted month for default behavior', () => {
    assert.equal(reportMonthQuerySchema.safeParse({}).success, true);
  });
});
