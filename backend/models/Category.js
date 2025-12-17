const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const Category = sequelize.define('Category', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    uniqueId: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false,
        defaultValue: () => `CAT-${uuidv4().substring(0, 8).toUpperCase()}`
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'categories',
    timestamps: true,
    hooks: {
        beforeCreate: async (category) => {
            if (!category.uniqueId) {
                category.uniqueId = `CAT-${uuidv4().substring(0, 8).toUpperCase()}`;
            }
        }
    }
});

module.exports = Category;
