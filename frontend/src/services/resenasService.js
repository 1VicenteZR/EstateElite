import api from './api';

export const resenasService = {
  listar: (agenteId)         => api.get(`/agentes/${agenteId}/resenas`).then((r) => r.data),
  crear:  (agenteId, data)   => api.post(`/agentes/${agenteId}/resenas`, data).then((r) => r.data),
};
