const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Question = require('./Questions');

const QuestionOption = sequelize.define('QuestionOption', {
    harf: {
        type: DataTypes.STRING,
        allowNull: false
    },
    metin: {
        type: DataTypes.TEXT,
        allowNull: false
    }
});

QuestionOption.belongsTo(Question);
Question.hasMany(QuestionOption);

module.exports = QuestionOption;