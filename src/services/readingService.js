import { api } from './apiClient';

export const readingService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/readings${query ? `?${query}` : ''}`);
  },

  getById: (id) => api.get(`/readings/${encodeURIComponent(id)}`),

  create: (payload) => api.post('/readings', payload),

  update: (id, payload) =>
    api.put(`/readings/${encodeURIComponent(id)}`, payload),

  remove: (id) =>
    api.delete(`/readings/${encodeURIComponent(id)}`),
};
