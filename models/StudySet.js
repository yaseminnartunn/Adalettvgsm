const { DataTypes } = require('sequelize');
const Profession = require('./Profession');
const sequelize = require('../config/database');
const StudySet = sequelize.define('StudySet', {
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
    icerik: {
        type: DataTypes.TEXT,
        allowNull: false
    }
});
StudySet.belongsTo(Profession);
Profession.hasMany(StudySet);
module.exports = StudySet;