const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Conversacion = sequelize.define('Conversacion', {
  id:               { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  propiedad_id:     { type: DataTypes.UUID, allowNull: false },
  comprador_id:     { type: DataTypes.UUID, allowNull: false },
  agente_id:        { type: DataTypes.UUID, allowNull: false },
  ultimo_mensaje:   { type: DataTypes.TEXT, allowNull: true },
  no_leidos_agente:     { type: DataTypes.INTEGER, defaultValue: 0 },
  no_leidos_comprador:  { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
  tableName: 'conversaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ unique: true, fields: ['propiedad_id', 'comprador_id'] }],
});

module.exports = Conversacion;
