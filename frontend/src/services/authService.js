import api from './api';

export const authService = {
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    return data;
  },

  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    return data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
  },

  me: async () => {
    const { data } = await api.get('/auth/me');
    return data.usuario;
  },

  getUsuarioLocal: () => {
    const u = localStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  },

  getToken: () => localStorage.getItem('token'),
};
