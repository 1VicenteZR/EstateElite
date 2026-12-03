import api from './api';

export const dashboardService = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
  propiedades: () => api.get('/dashboard/propiedades').then((r) => r.data),
  actividad: () => api.get('/dashboard/actividad').then((r) => r.data),
  comprador: () => api.get('/dashboard/comprador').then((r) => r.data),
  admin: () => api.get('/dashboard/admin').then((r) => r.data),
};
