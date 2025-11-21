const winston = require('winston');
const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `${timestamp} ${level}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/audit.log' })
  ]
});

// Modelo de auditoría
const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: Sequelize.STRING, // ID de Keycloak
    allowNull: true
  },
  action: {
    type: Sequelize.STRING,
    allowNull: false
  },
  resource: {
    type: Sequelize.STRING,
    allowNull: false
  },
  resourceId: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  details: {
    type: Sequelize.TEXT,
    allowNull: true
  },
  ipAddress: {
    type: Sequelize.STRING,
    allowNull: true
  },
  userAgent: {
    type: Sequelize.STRING,
    allowNull: true
  },
  createdAt: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  }
}, {
  tableName: 'audit_logs'
});

// Modelo de mensajes pendientes
const PendingMessage = sequelize.define('PendingMessage', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  encryptedData: {
    type: Sequelize.TEXT,
    allowNull: false
  },
  retryCount: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  status: {
    type: Sequelize.ENUM('pending', 'sent', 'failed'),
    defaultValue: 'pending'
  },
  createdAt: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  },
  updatedAt: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  }
}, {
  tableName: 'pending_messages'
});

// Middleware de auditoría
const auditMiddleware = (action, resource) => {
  return (req, res, next) => {
    const originalSend = res.send;

    res.send = function(data) {
      // Registrar acción después de que se complete la respuesta
      const userId = req.user ? req.user.sub : null;
      const resourceId = req.params.id || null;
      const details = JSON.stringify({
        method: req.method,
        url: req.url,
        statusCode: res.statusCode
      });

      AuditLog.create({
        userId,
        action,
        resource,
        resourceId,
        details,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }).catch(err => {
        logger.error('Error al registrar auditoría:', err);
      });

      logger.info(`${action} ${resource} por usuario ${userId || 'anónimo'}: ${req.method} ${req.url}`);

      originalSend.call(this, data);
    };

    next();
  };
};

module.exports = {
  AuditLog,
  PendingMessage,
  auditMiddleware
};
