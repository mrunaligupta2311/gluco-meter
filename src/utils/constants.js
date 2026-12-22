export const APP_NAME = 'Gluco Meter';
export const APP_SHORT_NAME = 'GM';

export const API_ENDPOINTS = {
  AUTH: '/auth',
  READINGS: '/readings',
  REPORTS: '/reports',
};

export const READING_SLOTS = [
  { value: 'morning', label: 'Morning (Fasting)' },
  { value: 'after_breakfast', label: 'After Breakfast' },
  { value: 'after_lunch', label: 'After Lunch' },
  { value: 'after_dinner', label: 'After Dinner' },
];

export const GLUCOSE_LIMITS = {
  MIN: 40,
  MAX: 600,
};

export const READING_LIMITS = {
  MAX_PER_DAY: 4,
};

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  READINGS: '/readings',
  ADD_READING: '/readings/add',
  REPORTS: '/reports',
  PROFILE: '/profile',
  SETTINGS: '/settings',
};

export const STORAGE_KEYS = {
  TOKEN: 'gm_token',
  USER: 'gm_user',
};
