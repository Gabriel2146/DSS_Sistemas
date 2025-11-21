const axios = require('axios');
const { PendingMessage, LabOrder } = require('../models');
const winston = require('winston');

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
    new winston.transports.File({ filename: 'logs/retry.log' })
  ]
});

class RetryService {
  constructor() {
    this.interval = null;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    logger.info('Servicio de reintento iniciado');

    // Ejecutar cada 5 minutos
    this.interval = setInterval(() => {
      this.processPendingMessages();
    }, 5 * 60 * 1000);

    // Ejecutar inmediatamente al iniciar
    this.processPendingMessages();
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
    logger.info('Servicio de reintento detenido');
  }

  async processPendingMessages() {
    try {
      const pendingMessages = await PendingMessage.findAll({
        where: {
          status: 'pending',
          retryCount: {
            [require('sequelize').Op.lt]: 10 // Menos de 10 reintentos
          }
        },
        include: [{
          model: LabOrder,
          as: 'labOrder'
        }]
      });

      logger.info(`Procesando ${pendingMessages.length} mensajes pendientes`);

      for (const message of pendingMessages) {
        try {
          const response = await axios.post('http://labresults-system:3003/api/external/orders', {
            data: message.encryptedData
          }, {
            headers: {
              'X-API-Key': process.env.API_KEY,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          });

          // Actualizar mensaje como enviado
          await message.update({
            status: 'sent',
            retryCount: message.retryCount + 1
          });

          // Actualizar orden con ID de LabResults
          if (message.labOrder) {
            await message.labOrder.update({
              labResultsId: response.data.orderId,
              status: 'in_progress'
            });
          }

          logger.info(`Mensaje ${message.id} enviado exitosamente`);

        } catch (error) {
          logger.error(`Error reenviando mensaje ${message.id}:`, error.message);

          // Incrementar contador de reintentos
          await message.update({
            retryCount: message.retryCount + 1,
            status: message.retryCount >= 9 ? 'failed' : 'pending'
          });
        }
      }

    } catch (error) {
      logger.error('Error procesando mensajes pendientes:', error);
    }
  }
}

module.exports = new RetryService();
