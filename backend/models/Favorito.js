const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Favorito = sequelize.define(
  'Favorito',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    usuario_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    propiedad_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: 'favoritos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['usuario_id', 'propiedad_id'] }],
  }
);

module.exports = Favorito;
