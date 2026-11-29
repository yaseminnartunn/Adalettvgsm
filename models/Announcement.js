const {DataTypes} = require('sequelize');
const sequlize = require('../config/database');

const Announcement = sequlize.define('Announcement', {
    baslik: {
        type: DataTypes.STRING,
        allowNull: false 
    },

    icerik: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    tarih: {
        type:DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});
module.export = Announcement;