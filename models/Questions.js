const {DataTypes, Model} = require('sequelize');
const sequelize = require('../config/database');
const Profession = require('./Profession');
const Question = sequelize.define('Question', {
    metin: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    tip: {
        type: DataTypes.ENUM('coktan_secmeli', 'dogru_yanlis'),
        allowNull: false
    },
    dogruCevap: {
        type: DataTypes.STRING,
        allowNull: false
    },
    aciklama: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});
Question.belongsTo(Profession);
Profession.hasMany(Question);

module.exports = Question;
