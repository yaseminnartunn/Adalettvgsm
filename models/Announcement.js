const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Announcement = sequelize.define('Announcement', {

    baslik: {
        type: DataTypes.STRING,
        allowNull: false
    },

    icerik: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    tarih: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }

});
module.exports = Announcement;