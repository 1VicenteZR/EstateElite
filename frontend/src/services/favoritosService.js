import api from './api';

export const favoritosService = {
  listar: () => api.get('/favoritos').then((r) => r.data),
  listarIds: () => api.get('/favoritos/ids').then((r) => r.data),
  toggle: (propiedadId) => api.post(`/favoritos/${propiedadId}`).then((r) => r.data),
};
