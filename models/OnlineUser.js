const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OnlineUser = sequelize.define('OnlineUser', {
    sessionId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    lastActiveAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'lastActivity'
    }
});

module.exports = OnlineUser;