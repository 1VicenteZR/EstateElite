import api from './api';

export const visitasService = {
  solicitar: (data)     => api.post('/visitas', data).then((r) => r.data),
  listar:    ()         => api.get('/visitas').then((r) => r.data),
  actualizar:(id, data) => api.patch(`/visitas/${id}`, data).then((r) => r.data),
};
