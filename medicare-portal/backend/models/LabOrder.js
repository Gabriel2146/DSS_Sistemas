const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const LabOrder = sequelize.define('LabOrder', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'patients',
        key: 'id'
      }
    },
    doctorId: {
      type: DataTypes.STRING, // ID del usuario de Keycloak
      allowNull: false
    },
    orderNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    tests: {
      type: DataTypes.JSON, // Array de pruebas solicitadas
      allowNull: false
    },
    priority: {
      type: DataTypes.ENUM('routine', 'urgent', 'stat'),
      defaultValue: 'routine'
    },
    status: {
      type: DataTypes.ENUM('ordered', 'in_progress', 'completed', 'cancelled', 'error'),
      defaultValue: 'ordered'
    },
    orderDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    labResultsId: {
      type: DataTypes.INTEGER, // ID de la orden en LabResults System
      allowNull: true
    }
  }, {
    tableName: 'lab_orders',
    timestamps: true
  });

  // Asociación con PendingMessage
  LabOrder.associate = (models) => {
    LabOrder.hasMany(models.PendingMessage, {
      foreignKey: 'orderId',
      as: 'pendingMessages'
    });
  };

  return LabOrder;
};
