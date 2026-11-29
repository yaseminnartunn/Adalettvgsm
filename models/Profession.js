const {DataTypes} = require('sequelize');
const Category=require('./Category');
const sequlize = require('../config/database');
const Profession = sequlize.define('Profession', {
    ad: {
        type: DataTypes.STRING,
        allowNull: false 
    }

});

Profession.belongsTo(Category);
Category.hasMany(Profession);
module.exports = Profession;