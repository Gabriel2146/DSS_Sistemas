# TODO: Desarrollo de MediCare Portal y LabResults System

## Fase 1: Estructuras de Proyecto
- [ ] Crear directorios base para medicare-portal y labresults-system
- [ ] Configurar docker-compose.yml y .env para ambos sistemas
- [ ] Crear subdirectorios y archivos base (Dockerfiles, package.json, etc.)

## Fase 2: Backend MediCare Portal
- [ ] Implementar server.js, modelos (Patient, Appointment, LabOrder), rutas (patients, labOrders)
- [ ] Configurar autenticación con Keycloak (middleware auth.js, audit.js)
- [ ] Configurar base de datos con Sequelize
- [ ] Crear realm-export.json para Keycloak

## Fase 3: Frontend MediCare Portal
- [ ] Implementar App.js, componentes, servicios, AuthContext
- [ ] Configurar React Router, Axios, Bootstrap
- [ ] Crear nginx.conf y Dockerfile para frontend

## Fase 4: Backend LabResults System
- [ ] Implementar server.js, modelos (User, Patient, TestResult), rutas (auth, patients, results)
- [ ] Configurar autenticación JWT con bcrypt
- [ ] Implementar encriptación con CryptoJS (utils/encryption.js)
- [ ] Configurar logging y auditoría

## Fase 5: Frontend LabResults System
- [ ] Implementar App.js, componentes, AuthService
- [ ] Configurar React Router, Axios, Material-UI
- [ ] Crear nginx.conf y Dockerfile para frontend

## Fase 6: Integración entre Sistemas
- [ ] Implementar endpoint /api/external/orders en LabResults
- [ ] Configurar API Key y encriptación compartida
- [ ] Implementar tabla pending_messages y cron job en MediCare
- [ ] Configurar webhook para envío de resultados

## Fase 7: Pruebas y Despliegue
- [ ] Probar autenticación en ambos sistemas
- [ ] Verificar encriptación y comunicación entre sistemas
- [ ] Ejecutar docker-compose up para ambos
