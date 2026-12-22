const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Profession = require('./Profession');

const QuestionPackage = sequelize.define('QuestionPackage', {
    baslik: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    aciklama: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    ornekMi: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});
QuestionPackage.belongsTo(Profession);
Profession.hasMany(QuestionPackage);

module.exports = QuestionPackage;