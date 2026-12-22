const {DataTypes} = require('sequelize');
const sequelize = require('../config/database');

const Gallery = sequelize.define('Gallery', {
    baslik: {
        type: DataTypes.STRING,
        allowNull: false 
    },

    resimYolu: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

module.exports = Gallery;