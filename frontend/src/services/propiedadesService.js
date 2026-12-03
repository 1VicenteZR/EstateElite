import api from './api';

export const propiedadesService = {
  listar: (params = {}) =>
    api.get('/propiedades', { params }).then((r) => r.data),

  obtener: (id) =>
    api.get(`/propiedades/${id}`).then((r) => r.data),

  crear: (data) =>
    api.post('/propiedades', data).then((r) => r.data),

  actualizar: (id, data) =>
    api.put(`/propiedades/${id}`, data).then((r) => r.data),

  eliminar: (id) =>
    api.delete(`/propiedades/${id}`).then((r) => r.data),

  misPropiedades: () =>
    api.get('/propiedades/mis-propiedades').then((r) => r.data),

  subirImagenes: (id, files, etiquetas = []) => {
    const form = new FormData();
    files.forEach((f) => form.append('imagenes', f));
    form.append('etiquetas', JSON.stringify(etiquetas));
    return api.post(`/propiedades/${id}/imagenes`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },

  eliminarImagen: (propiedadId, imagenId) =>
    api.delete(`/propiedades/${propiedadId}/imagenes/${imagenId}`).then((r) => r.data),

  toggleActivo: (id) =>
    api.patch(`/propiedades/${id}/toggle`).then((r) => r.data),

  cercanas: (lat, lng, radio = 5, excluirId = null) =>
    api.get('/propiedades/cercanas', { params: { lat, lng, radio, excluirId } }).then((r) => r.data),

  similares: (id) =>
    api.get(`/propiedades/${id}/similares`).then((r) => r.data),
};
