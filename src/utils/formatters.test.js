import { describe, it, expect } from 'vitest';
import {
  formatGlucose,
  formatAverage,
  getGlucoseStatus,
  formatNumber
} from './formatters';

describe('Glucose formatters', () => {
  it('formats glucose values', () => {
    expect(formatGlucose(120)).toBe('120 mg/dL');
    expect(formatGlucose(null)).toBe('0 mg/dL');
    expect(formatGlucose('invalid')).toBe('--');
  });

  it('formats averages to one decimal place', () => {
    expect(formatAverage(123.456)).toBe('123.5');
    expect(formatAverage('invalid')).toBe('--');
  });

  it('classifies glucose readings', () => {
    expect(getGlucoseStatus(60)).toBe('low');
    expect(getGlucoseStatus(100)).toBe('in-range');
    expect(getGlucoseStatus(200)).toBe('high');
    expect(getGlucoseStatus('invalid')).toBe('unknown');
  });

  it('formats numbers and handles invalid values', () => {
    expect(formatNumber(1000)).toBe('1,000');
    expect(formatNumber('invalid')).toBe('--');
  });
});
