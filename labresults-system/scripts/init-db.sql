-- Script de inicialización de base de datos para LabResults System

-- Crear usuario administrador por defecto
INSERT INTO users (username, password, email, role, "createdAt", "updatedAt")
VALUES (
  'admin',
  '$2b$10$8K3.5wJ8X9Y2Z4A6B8C0E2F4G6H8I0K2M4O6Q8S0U2W4Y6', -- password: admin123
  'admin@labresults.com',
  'admin',
  NOW(),
  NOW()
) ON CONFLICT (username) DO NOTHING;

-- Crear tabla de mensajes pendientes si no existe
CREATE TABLE IF NOT EXISTS pending_messages (
  id SERIAL PRIMARY KEY,
  order_id INTEGER,
  encrypted_data TEXT NOT NULL,
  retry_count INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_test_results_patient_id ON test_results(patient_id);
CREATE INDEX IF NOT EXISTS idx_test_results_status ON test_results(status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_pending_messages_status ON pending_messages(status);
