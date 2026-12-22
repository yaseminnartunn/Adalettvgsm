const { DataTypes } = require('sequelize');
const Category = require('./Category');
const sequlize = require('../config/database');
const Profession = sequlize.define('Profession', {
    ad: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    }

});

Profession.belongsTo(Category);
Category.hasMany(Profession);
module.exports = Profession;