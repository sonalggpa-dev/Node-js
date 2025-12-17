const { Sequelize } = require('sequelize');

// Import database configuration
const dbConfig = require('../db/config');

// Use development or production based on NODE_ENV
const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        logging: config.logging,
        pool: config.pool
    }
);

module.exports = sequelize;
