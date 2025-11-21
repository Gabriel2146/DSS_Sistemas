const express = require('express');
const router = express.Router();
const axios = require('axios');
const { LabOrder, Patient, PendingMessage } = require('../models');
const { auditMiddleware } = require('../middleware/audit');
const { encryptData } = require('../utils/encryption');

// GET /api/lab-orders - Obtener todas las órdenes de laboratorio
router.get('/', auditMiddleware('read', 'lab_orders'), async (req, res) => {
  try {
    const orders = await LabOrder.findAll({
      include: [{
        model: Patient,
        attributes: ['id', 'firstName', 'lastName', 'identificationNumber']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    console.error('Error obteniendo órdenes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/lab-orders/:id - Obtener orden por ID
router.get('/:id', auditMiddleware('read', 'lab_order'), async (req, res) => {
  try {
    const order = await LabOrder.findByPk(req.params.id, {
      include: [{
        model: Patient,
        attributes: ['id', 'firstName', 'lastName', 'identificationNumber', 'dateOfBirth', 'gender']
      }]
    });
    if (!order) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }
    res.json(order);
  } catch (error) {
    console.error('Error obteniendo orden:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/lab-orders - Crear nueva orden de laboratorio
router.post('/', auditMiddleware('create', 'lab_order'), async (req, res) => {
  try {
    const { patientId, tests, priority, notes } = req.body;
    const doctorId = req.user.sub; // ID del usuario de Keycloak

    // Generar número de orden único
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Crear orden en BD local
    const order = await LabOrder.create({
      patientId,
      doctorId,
      orderNumber,
      tests,
      priority,
      notes
    });

    // Preparar datos para enviar a LabResults System
    const patient = await Patient.findByPk(patientId);
    const orderData = {
      orderId: order.id,
      orderNumber,
      patient: {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        identificationNumber: patient.identificationNumber,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender
      },
      tests,
      priority,
      notes,
      orderedBy: doctorId,
      orderedAt: order.createdAt
    };

    // Encriptar datos
    const encryptedData = encryptData(orderData, process.env.SHARED_ENCRYPTION_KEY);

    // Intentar enviar a LabResults System
    try {
      const response = await axios.post('http://labresults-system:3003/api/external/orders', {
        data: encryptedData
      }, {
        headers: {
          'X-API-Key': process.env.API_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      // Actualizar orden con ID de LabResults
      await order.update({ labResultsId: response.data.orderId, status: 'in_progress' });

    } catch (error) {
      console.error('Error enviando orden a LabResults:', error);

      // Guardar en tabla de mensajes pendientes
      await PendingMessage.create({
        orderId: order.id,
        encryptedData,
        status: 'pending'
      });

      // Actualizar estado de la orden
      await order.update({ status: 'ordered' });
    }

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creando orden:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /api/lab-orders/:id - Actualizar orden
router.put('/:id', auditMiddleware('update', 'lab_order'), async (req, res) => {
  try {
    const [updated] = await LabOrder.update(req.body, {
      where: { id: req.params.id }
    });
    if (!updated) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }
    const order = await LabOrder.findByPk(req.params.id);
    res.json(order);
  } catch (error) {
    console.error('Error actualizando orden:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/lab-orders/:id - Eliminar orden
router.delete('/:id', auditMiddleware('delete', 'lab_order'), async (req, res) => {
  try {
    const deleted = await LabOrder.destroy({
      where: { id: req.params.id }
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }
    res.status(204).send();
  } catch (error) {
    console.error('Error eliminando orden:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
