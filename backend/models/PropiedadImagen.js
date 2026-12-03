const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PropiedadImagen = sequelize.define(
  'PropiedadImagen',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    url: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    orden: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    etiqueta: {
      type: DataTypes.ENUM('portada', 'sala', 'cocina', 'recamara', 'bano', 'jardin', 'exterior', 'otro'),
      defaultValue: null,
      allowNull: true,
    },
    propiedad_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: 'propiedad_imagenes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = PropiedadImagen;
