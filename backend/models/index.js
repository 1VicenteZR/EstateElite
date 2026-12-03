const sequelize = require('../config/database');
const User = require('./User');
const Propiedad = require('./Propiedad');
const PropiedadImagen = require('./PropiedadImagen');
const Favorito = require('./Favorito');
const Conversacion = require('./Conversacion');
const Mensaje = require('./Mensaje');
const Visita = require('./Visita');
const Resena = require('./Resena');
const ContenidoPagina = require('./ContenidoPagina');

// Propiedades ↔ Agente
User.hasMany(Propiedad, { foreignKey: 'agente_id', as: 'propiedades' });
Propiedad.belongsTo(User, { foreignKey: 'agente_id', as: 'agente' });

// Propiedades ↔ Imágenes
Propiedad.hasMany(PropiedadImagen, { foreignKey: 'propiedad_id', as: 'imagenes' });
PropiedadImagen.belongsTo(Propiedad, { foreignKey: 'propiedad_id', as: 'propiedad' });

// Favoritos
User.hasMany(Favorito, { foreignKey: 'usuario_id', as: 'favoritos' });
Favorito.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });
Propiedad.hasMany(Favorito, { foreignKey: 'propiedad_id', as: 'favoritos' });
Favorito.belongsTo(Propiedad, { foreignKey: 'propiedad_id', as: 'propiedad' });

// Conversaciones
Conversacion.belongsTo(Propiedad, { foreignKey: 'propiedad_id', as: 'propiedad' });
Conversacion.belongsTo(User, { foreignKey: 'comprador_id', as: 'comprador' });
Conversacion.belongsTo(User, { foreignKey: 'agente_id', as: 'agente' });
Conversacion.hasMany(Mensaje, { foreignKey: 'conversacion_id', as: 'mensajes' });

// Mensajes
Mensaje.belongsTo(Conversacion, { foreignKey: 'conversacion_id', as: 'conversacion' });
Mensaje.belongsTo(User, { foreignKey: 'remitente_id', as: 'remitente' });

// Visitas
Visita.belongsTo(Propiedad, { foreignKey: 'propiedad_id', as: 'propiedad' });
Visita.belongsTo(User, { foreignKey: 'comprador_id', as: 'comprador' });
Visita.belongsTo(User, { foreignKey: 'agente_id',    as: 'agente' });
User.hasMany(Visita, { foreignKey: 'comprador_id', as: 'visitas_comprador' });
User.hasMany(Visita, { foreignKey: 'agente_id',    as: 'visitas_agente' });

// Reseñas
Resena.belongsTo(User, { foreignKey: 'agente_id',    as: 'agente' });
Resena.belongsTo(User, { foreignKey: 'comprador_id', as: 'comprador' });
User.hasMany(Resena, { foreignKey: 'agente_id',    as: 'resenas_recibidas' });
User.hasMany(Resena, { foreignKey: 'comprador_id', as: 'resenas_escritas' });

module.exports = { sequelize, User, Propiedad, PropiedadImagen, Favorito, Conversacion, Mensaje, Visita, Resena, ContenidoPagina };
