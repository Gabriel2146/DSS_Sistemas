const express = require('express');
const router = express.Router();
const { LabOrder } = require('../models');
const { decryptData } = require('../utils/encryption');

// POST /api/webhook/results - Recibir resultados de laboratorio
router.post('/results', async (req, res) => {
  try {
    const { data } = req.body;
    const apiKey = req.headers['x-api-key'];

    // Validar API Key
    if (apiKey !== process.env.API_KEY) {
      return res.status(401).json({ error: 'API Key inválida' });
    }

    // Desencriptar datos
    const resultsData = decryptData(data, process.env.SHARED_ENCRYPTION_KEY);

    // Buscar la orden correspondiente
    const order = await LabOrder.findOne({
      where: { labResultsId: resultsData.orderId }
    });

    if (!order) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }

    // Aquí podrías guardar los resultados en una tabla de resultados
    // o actualizar el estado de la orden
    await order.update({ status: 'completed' });

    console.log(`Resultados recibidos para orden ${order.id}`);

    res.json({ status: 'received' });

  } catch (error) {
    console.error('Error procesando webhook:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
