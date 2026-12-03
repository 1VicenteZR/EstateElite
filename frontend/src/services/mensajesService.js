import api from './api';

export const mensajesService = {
  listarConversaciones: () =>
    api.get('/conversaciones').then((r) => r.data),

  contarNoLeidos: () =>
    api.get('/conversaciones/no-leidos').then((r) => r.data),

  obtenerMensajes: (id) =>
    api.get(`/conversaciones/${id}/mensajes`).then((r) => r.data),

  iniciar: (propiedad_id, contenido) =>
    api.post('/conversaciones', { propiedad_id, contenido }).then((r) => r.data),

  enviar: (id, contenido) =>
    api.post(`/conversaciones/${id}/mensajes`, { contenido }).then((r) => r.data),
};
