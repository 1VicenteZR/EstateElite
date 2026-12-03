const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Propiedad = sequelize.define(
  'Propiedad',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    titulo: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: { notEmpty: true, len: [3, 200] },
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    precio: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM('casa', 'departamento', 'terreno', 'local'),
      allowNull: false,
    },
    operacion: {
      type: DataTypes.ENUM('venta', 'renta'),
      allowNull: false,
    },
    direccion: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    colonia: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    ciudad: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    metros_cuadrados: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    recamaras: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    banos: {
      type: DataTypes.DECIMAL(3, 1),
      allowNull: true,
      defaultValue: 0,
    },
    estacionamientos: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    latitud: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitud: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    estado: {
      type: DataTypes.ENUM('disponible', 'en_proceso', 'vendida', 'reservada'),
      defaultValue: 'disponible',
      allowNull: false,
    },
    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    agente_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: 'propiedades',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Propiedad;
