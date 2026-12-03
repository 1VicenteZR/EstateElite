const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Resena = sequelize.define(
  'Resena',
  {
    id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    agente_id:    { type: DataTypes.UUID, allowNull: false },
    comprador_id: { type: DataTypes.UUID, allowNull: false },
    calificacion: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
    comentario:   { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'resenas',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [{ unique: true, fields: ['agente_id', 'comprador_id'] }],
  }
);

module.exports = Resena;
