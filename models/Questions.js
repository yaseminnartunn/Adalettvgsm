const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');
const Profession = require('./Profession');
const QuestionPackage = require('./QuestionPackage');
const Question = sequelize.define('Question', {
    soru_no: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    metin: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    tip: {
        type: DataTypes.ENUM('cevapli', 'coktan_secmeli', 'dogru_yanlis'),
        allowNull: false
    },
    dogruCevap: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    aciklama: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    dayanak: {
        type: DataTypes.STRING,
        allowNull: true
    }
});
Question.belongsTo(Profession);
Profession.hasMany(Question);
Question.belongsTo(QuestionPackage, { onDelete: 'CASCADE' });
QuestionPackage.hasMany(Question, { onDelete: 'CASCADE' });

module.exports = Question;
