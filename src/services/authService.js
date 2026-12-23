import { api } from './apiClient';

export const authService = {
  register: (payload) => api.post('/auth/register', payload),

  login: async (payload) => {
    const response = await api.post('/auth/login', payload);
    authService.setSession(response);
    return response;
  },

  verifyEmail: (email, otp) =>
    api.post('/auth/verify-email', { email, otp }),

  resendVerification: (email) =>
    api.post('/auth/resend-verification', { email }),

  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),

  verifyResetOtp: (email, otp) =>
    api.post('/auth/verify-reset-otp', { email, otp }),

  resetPassword: (email, otp, password) =>
    api.post('/auth/reset-password', { email, otp, password }),

  setSession: (response) => {
    if (response.token) localStorage.setItem('gm_token', response.token);
    if (response.user) localStorage.setItem('gm_user', JSON.stringify(response.user));
  },

  getProfile: () => api.get('/auth/me'),

  updateProfile: async (payload) => {
    const response = await api.put('/auth/me', payload);
    authService.setSession(response);
    return response;
  },

  logout: () => {
    localStorage.removeItem('gm_token');
    localStorage.removeItem('gm_user');
  },

  getCurrentUser: () => {
    try {
      return JSON.parse(localStorage.getItem('gm_user') || 'null');
    } catch {
      return null;
    }
  },

  isAuthenticated: () => Boolean(localStorage.getItem('gm_token')),
};
