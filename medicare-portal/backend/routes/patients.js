const express = require('express');
const router = express.Router();
const { Patient } = require('../models');
const { auditMiddleware } = require('../middleware/audit');

// GET /api/patients - Obtener todos los pacientes
router.get('/', auditMiddleware('read', 'patients'), async (req, res) => {
  try {
    const patients = await Patient.findAll({
      attributes: { exclude: ['createdAt', 'updatedAt'] }
    });
    res.json(patients);
  } catch (error) {
    console.error('Error obteniendo pacientes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/patients/:id - Obtener paciente por ID
router.get('/:id', auditMiddleware('read', 'patient'), async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    res.json(patient);
  } catch (error) {
    console.error('Error obteniendo paciente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/patients - Crear nuevo paciente
router.post('/', auditMiddleware('create', 'patient'), async (req, res) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (error) {
    console.error('Error creando paciente:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Número de identificación ya existe' });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /api/patients/:id - Actualizar paciente
router.put('/:id', auditMiddleware('update', 'patient'), async (req, res) => {
  try {
    const [updated] = await Patient.update(req.body, {
      where: { id: req.params.id }
    });
    if (!updated) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    const patient = await Patient.findByPk(req.params.id);
    res.json(patient);
  } catch (error) {
    console.error('Error actualizando paciente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/patients/:id - Eliminar paciente
router.delete('/:id', auditMiddleware('delete', 'patient'), async (req, res) => {
  try {
    const deleted = await Patient.destroy({
      where: { id: req.params.id }
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error eliminando paciente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
