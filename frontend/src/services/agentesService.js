import api from './api';

export const agentesService = {
  perfil: (id) => api.get(`/agentes/${id}`).then((r) => r.data),
};
