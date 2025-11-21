const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { encrypt, decrypt } = require('../utils/encryption');

const Patient = sequelize.define('Patient', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dateOfBirth: {
    type: DataTypes.DATE,
    allowNull: false
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other'),
    allowNull: false
  },
  identificationNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    set(value) {
      this.setDataValue('identificationNumber', encrypt(value));
    },
    get() {
      const rawValue = this.getDataValue('identificationNumber');
      return rawValue ? decrypt(rawValue) : null;
    }
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
    set(value) {
      this.setDataValue('address', value ? encrypt(value) : null);
    },
    get() {
      const rawValue = this.getDataValue('address');
      return rawValue ? decrypt(rawValue) : null;
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
    set(value) {
      this.setDataValue('phone', value ? encrypt(value) : null);
    },
    get() {
      const rawValue = this.getDataValue('phone');
      return rawValue ? decrypt(rawValue) : null;
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'patients'
});

module.exports = Patient;
