const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Mensaje = sequelize.define('Mensaje', {
  id:               { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  conversacion_id:  { type: DataTypes.UUID, allowNull: false },
  remitente_id:     { type: DataTypes.UUID, allowNull: false },
  contenido:        { type: DataTypes.TEXT, allowNull: false },
}, {
  tableName: 'mensajes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Mensaje;
