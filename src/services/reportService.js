import { api } from './apiClient';

export const reportService = {
  getDashboardSummary: () => api.get('/reports/dashboard-summary'),
  getWeeklyTrend: () => api.get('/reports/weekly-trend'),
  getAnalytics: (from, to) => api.get(
    `/reports/analytics?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
  ),


  getDaily: (date) =>
    api.get(`/reports/daily?date=${encodeURIComponent(date)}`),

  getMonthToDate: (date) =>
    api.get(`/reports/month-to-date?date=${encodeURIComponent(date)}`),

  getMonthly: (month) =>
    api.get(`/reports/monthly?month=${encodeURIComponent(month)}`),
};
