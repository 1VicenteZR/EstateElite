const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ContenidoPagina = sequelize.define('ContenidoPagina', {
  pagina: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
  },
  datos: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    get() {
      const v = this.getDataValue('datos');
      try { return v ? JSON.parse(v) : null; } catch { return null; }
    },
    set(v) {
      this.setDataValue('datos', v ? JSON.stringify(v) : null);
    },
  },
}, {
  tableName: 'contenido_paginas',
  timestamps: true,
});

module.exports = ContenidoPagina;
