const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Visita = sequelize.define(
  'Visita',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    propiedad_id: { type: DataTypes.UUID, allowNull: false },
    comprador_id: { type: DataTypes.UUID, allowNull: false },
    agente_id:    { type: DataTypes.UUID, allowNull: false },
    fecha:        { type: DataTypes.DATEONLY, allowNull: false },
    hora:         { type: DataTypes.STRING(5), allowNull: false },
    estado: {
      type: DataTypes.ENUM('pendiente', 'confirmada', 'cancelada'),
      defaultValue: 'pendiente',
    },
    notas: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'visitas',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Visita;
