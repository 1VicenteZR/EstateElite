import api from './api';

export const contenidoService = {
  obtener: (pagina) => api.get(`/contenido/${pagina}`).then((r) => r.data.datos),
  guardar: (pagina, datos) => api.put(`/contenido/${pagina}`, { datos }).then((r) => r.data),
};
