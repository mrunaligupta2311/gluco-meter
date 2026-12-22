import { api } from './apiClient';

export const settingsService = {
  get: () => api.get('/auth/preferences'),
  update: payload => api.put('/auth/preferences',payload),
  changePassword: payload => api.post('/auth/change-password',payload)
};
