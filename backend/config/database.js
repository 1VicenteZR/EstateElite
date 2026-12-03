const { Sequelize } = require('sequelize');
require('dotenv').config();

const commonOptions = {
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};

// En Railway el plugin de MySQL expone MYSQL_URL; también se acepta DATABASE_URL.
// En local se usan las variables DB_* individuales.
const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;

const sequelize = connectionUrl
  ? new Sequelize(connectionUrl, commonOptions)
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        ...commonOptions,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
      }
    );

module.exports = sequelize;
