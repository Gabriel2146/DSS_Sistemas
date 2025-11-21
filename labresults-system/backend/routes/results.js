const express = require('express');
const winston = require('winston');
const TestResult = require('../models/TestResult');
const Patient = require('../models/Patient');
const jwt = require('jsonwebtoken');

const router = express.Router();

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
    new winston.transports.File({ filename: 'logs/results.log' })
  ]
});

// Middleware para verificar JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    req.user = user;
    next();
  });
};

// Obtener resultados de laboratorio
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { patientId, status } = req.query;

    const whereClause = {};
    if (patientId) whereClause.patientId = patientId;
    if (status) whereClause.status = status;

    const results = await TestResult.findAll({
      where: whereClause,
      include: [{
        model: Patient,
        attributes: ['firstName', 'lastName', 'identificationNumber']
      }],
      order: [['createdAt', 'DESC']]
    });

    logger.info(`Usuario ${req.user.username} consultó resultados de laboratorio`);
    res.json(results);
  } catch (error) {
    logger.error('Error al obtener resultados:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener resultado por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await TestResult.findByPk(req.params.id, {
      include: [{
        model: Patient,
        attributes: ['firstName', 'lastName', 'identificationNumber']
      }]
    });

    if (!result) {
      return res.status(404).json({ error: 'Resultado no encontrado' });
    }

    logger.info(`Usuario ${req.user.username} consultó resultado ${req.params.id}`);
    res.json(result);
  } catch (error) {
    logger.error('Error al obtener resultado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear nuevo resultado
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { patientId, testType, result, units, referenceRange } = req.body;

    if (!patientId || !testType || !result) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    // Verificar que el paciente existe
    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const newResult = await TestResult.create({
      patientId,
      testType,
      result,
      units,
      referenceRange,
      performedBy: req.user.id,
      performedAt: new Date(),
      status: 'completed'
    });

    logger.info(`Usuario ${req.user.username} creó resultado para paciente ${patientId}`);
    res.status(201).json(newResult);
  } catch (error) {
    logger.error('Error al crear resultado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar resultado
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await TestResult.findByPk(req.params.id);

    if (!result) {
      return res.status(404).json({ error: 'Resultado no encontrado' });
    }

    const { testType, result: resultValue, units, referenceRange, status } = req.body;

    await result.update({
      testType,
      result: resultValue,
      units,
      referenceRange,
      status,
      performedBy: req.user.id,
      performedAt: new Date()
    });

    logger.info(`Usuario ${req.user.username} actualizó resultado ${req.params.id}`);
    res.json(result);
  } catch (error) {
    logger.error('Error al actualizar resultado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para recibir órdenes desde MediCare Portal
router.post('/external/orders', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey || apiKey !== process.env.API_KEY) {
      logger.warn('Intento de acceso no autorizado al endpoint externo');
      return res.status(401).json({ error: 'API Key inválida' });
    }

    const { encryptedData } = req.body;

    if (!encryptedData) {
      return res.status(400).json({ error: 'Datos encriptados requeridos' });
    }

    const { decryptShared } = require('../utils/encryption');
    const decryptedData = decryptShared(encryptedData);
    const orderData = JSON.parse(decryptedData);

    // Aquí procesar la orden y crear resultados pendientes
    // Por simplicidad, creamos un resultado básico
    const newResult = await TestResult.create({
      patientId: orderData.patientId,
      testType: orderData.testType,
      result: 'Pendiente',
      status: 'pending'
    });

    logger.info(`Orden externa procesada para paciente ${orderData.patientId}`);
    res.json({ orderId: newResult.id, status: 'processed' });

  } catch (error) {
    logger.error('Error procesando orden externa:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
