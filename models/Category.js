const { DataTypes } = require('sequelize');
const sequlize = require('../config/database');
const Category = sequlize.define('Category', {
    ad: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true,
    },

    aciklama: {
        type: DataTypes.TEXT,
        allowNull: true
    }

});
module.exports = Category;
