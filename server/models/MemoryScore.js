const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const User = require('./User');

const MemoryScore = sequelize.define('MemoryScore', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    timeInSeconds: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    tileCount: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    completedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
});

MemoryScore.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(MemoryScore, { foreignKey: 'userId' });

module.exports = MemoryScore;
