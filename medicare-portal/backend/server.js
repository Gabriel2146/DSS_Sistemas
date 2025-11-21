const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const winston = require('winston');
const { Sequelize } = require('sequelize');
const passport = require('passport');
const KeycloakBearerStrategy = require('passport-keycloak-bearer');
const retryService = require('./utils/retryService');
require('dotenv').config();

// Configuración de logging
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
    new winston.transports.File({ filename: 'logs/medicare.log' })
  ]
});

// Inicializar Express
const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares básicos
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar Passport con Keycloak
passport.use(new KeycloakBearerStrategy({
  realm: 'medicare',
  url: process.env.KEYCLOAK_URL || 'http://keycloak:8080'
}, (token, done) => {
  // Aquí puedes validar roles adicionales si es necesario
  return done(null, token.content);
}));

app.use(passport.initialize());

// Middleware de autenticación
const requireAuth = passport.authenticate('keycloak', { session: false });

// Configurar Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME || 'medicare_db',
  process.env.DB_USER || 'medicare_user',
  process.env.DB_PASS || 'medicare_pass',
  {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: msg => logger.debug(msg)
  }
);

// Importar modelos
const Patient = require('./models/Patient')(sequelize);
const Appointment = require('./models/Appointment')(sequelize);
const LabOrder = require('./models/LabOrder')(sequelize);
const AuditLog = require('./middleware/audit').AuditLog;
const PendingMessage = require('./middleware/audit').PendingMessage;

// Sincronizar base de datos
sequelize.sync({ alter: true })
  .then(() => {
    logger.info('Base de datos sincronizada');
    // Iniciar servicio de reintento
    retryService.start();
  })
  .catch(err => logger.error('Error sincronizando BD:', err));

// Importar rutas
const patientRoutes = require('./routes/patients');
const labOrderRoutes = require('./routes/labOrders');
const webhookRoutes = require('./routes/webhook');

// Rutas públicas
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'MediCare Portal Backend' });
});

// Rutas protegidas
app.use('/api/patients', requireAuth, patientRoutes);
app.use('/api/lab-orders', requireAuth, labOrderRoutes);

// Webhook para resultados (público pero con API key)
app.use('/api/webhook', webhookRoutes);

// Middleware de manejo de errores
app.use((err, req, res, next) => {
  logger.error('Error:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Cleanup al cerrar
process.on('SIGINT', () => {
  logger.info('Cerrando servicio de reintento...');
  retryService.stop();
  process.exit(0);
});

// Iniciar servidor
app.listen(PORT, () => {
  logger.info(`MediCare Portal Backend corriendo en puerto ${PORT}`);
});

module.exports = app;
