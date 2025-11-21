const express = require('express');
const winston = require('winston');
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
    new winston.transports.File({ filename: 'logs/patients.log' })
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

// Obtener todos los pacientes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const patients = await Patient.findAll({
      order: [['createdAt', 'DESC']]
    });

    logger.info(`Usuario ${req.user.username} consultó lista de pacientes`);
    res.json(patients);
  } catch (error) {
    logger.error('Error al obtener pacientes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener paciente por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);

    if (!patient) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    logger.info(`Usuario ${req.user.username} consultó paciente ${req.params.id}`);
    res.json(patient);
  } catch (error) {
    logger.error('Error al obtener paciente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear nuevo paciente
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, dateOfBirth, gender, identificationNumber, address, phone, email } = req.body;

    if (!firstName || !lastName || !dateOfBirth || !gender || !identificationNumber) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    const newPatient = await Patient.create({
      firstName,
      lastName,
      dateOfBirth,
      gender,
      identificationNumber,
      address,
      phone,
      email
    });

    logger.info(`Usuario ${req.user.username} creó paciente ${newPatient.id}`);
    res.status(201).json(newPatient);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({ error: 'Número de identificación ya existe' });
    } else {
      logger.error('Error al crear paciente:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Actualizar paciente
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);

    if (!patient) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const { firstName, lastName, dateOfBirth, gender, identificationNumber, address, phone, email } = req.body;

    await patient.update({
      firstName,
      lastName,
      dateOfBirth,
      gender,
      identificationNumber,
      address,
      phone,
      email
    });

    logger.info(`Usuario ${req.user.username} actualizó paciente ${req.params.id}`);
    res.json(patient);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({ error: 'Número de identificación ya existe' });
    } else {
      logger.error('Error al actualizar paciente:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Eliminar paciente
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);

    if (!patient) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    await patient.destroy();

    logger.info(`Usuario ${req.user.username} eliminó paciente ${req.params.id}`);
    res.json({ message: 'Paciente eliminado exitosamente' });
  } catch (error) {
    logger.error('Error al eliminar paciente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
