import api from './api';

export const adminService = {
  // Usuarios
  listarUsuarios:   (params) => api.get('/admin/usuarios', { params }).then((r) => r.data),
  crearUsuario:     (data)   => api.post('/admin/usuarios', data).then((r) => r.data),
  actualizarUsuario:(id, data) => api.put(`/admin/usuarios/${id}`, data).then((r) => r.data),
  eliminarUsuario:  (id)     => api.delete(`/admin/usuarios/${id}`).then((r) => r.data),

  // Propiedades
  listarPropiedades: (params) => api.get('/admin/propiedades', { params }).then((r) => r.data),
  togglePropiedad:   (id)     => api.patch(`/admin/propiedades/${id}/toggle`).then((r) => r.data),
  eliminarPropiedad: (id)     => api.delete(`/admin/propiedades/${id}`).then((r) => r.data),
};
