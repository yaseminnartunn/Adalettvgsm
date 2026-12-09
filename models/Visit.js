const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Visit = sequelize.define('Visit', {
    sessionId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    visitDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    }
});

module.exports = Visit;
