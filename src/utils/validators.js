import { getTodayIndia } from './dateUtils';

export const validators = {
  required: (value) =>
    value !== undefined && value !== null && String(value).trim() !== '',

  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim()),

  password: (value) =>
    typeof value === 'string' && value.length >= 8,

  glucose: (value) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= 40 && number <= 600;
  },

  futureDate: (value) => {
    if (!value) return false;
    return value <= getTodayIndia();
  },
};

export function validateReading(reading, existingReadings = [], excludeId = null) {
  const errors = {};

  if (!validators.required(reading.date)) {
    errors.date = 'Date is required.';
  } else if (!validators.futureDate(reading.date)) {
    errors.date = 'Future dates are not allowed.';
  }

  if (!validators.required(reading.slot)) {
    errors.slot = 'Time slot is required.';
  }

  if (!validators.glucose(reading.value)) {
    errors.value = 'Glucose value must be a whole number between 40 and 600 mg/dL.';
  }

  const sameDay = existingReadings.filter((item) =>
    item.date === reading.date && String(item.id) !== String(excludeId)
  );

  if (sameDay.some((item) => item.slot === reading.slot)) {
    errors.slot = 'A reading already exists for this time slot.';
  }

  if (sameDay.length >= 4) {
    errors.date = 'Maximum 4 readings are allowed per day.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
