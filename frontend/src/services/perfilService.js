import api from './api';

export const perfilService = {
  obtener:         ()       => api.get('/perfil').then((r) => r.data),
  actualizar:      (data)   => api.put('/perfil', data).then((r) => r.data),
  cambiarPassword: (data)   => api.put('/perfil/password', data).then((r) => r.data),
  subirAvatar:     (file)   => {
    const form = new FormData();
    form.append('avatar', file);
    return api.post('/perfil/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
};
