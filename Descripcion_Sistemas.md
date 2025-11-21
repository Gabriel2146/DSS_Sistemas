Arquitectura Simplificada para Proyecto Universitario
Tabla Comparativa de Arquitecturas Simplificadas
AspectoMediCare Portal (Keycloak)LabResults System (Encriptación)Patrón ArquitectónicoMonolito ModularMonolito ModularFrontendReact (SPA)React (SPA)Hosting FrontendNginx en DockerNginx en DockerBackendNode.js + ExpressNode.js + ExpressBase de DatosPostgreSQLPostgreSQLContenedorizaciónDocker + Docker ComposeDocker + Docker ComposeAutenticaciónKeycloak (OAuth 2.0)JWT + bcryptGestión de IdentidadesKeycloakBase de datos localEncriptación en ReposoPostgreSQL column encryptionCryptoJS (AES-256)Encriptación en TránsitoHTTPS (certificado auto-firmado)HTTPS + Encriptación adicional de camposGestión de SecretosVariables de entorno (.env)Variables de entorno (.env)TokensJWT emitido por KeycloakJWT firmado con secret localSingle Sign-OnSí (vía Keycloak)NoMFAOpcional (TOTP vía Keycloak)No implementadoAutorizaciónRoles en KeycloakMiddleware de rolesLoggingWinston + archivos localesWinston + archivos localesMonitoreoConsola + logs básicosConsola + logs básicosAuditoríaTabla audit_log en PostgreSQLTabla audit_log en PostgreSQLEscalabilidadManual (múltiples contenedores)Manual (múltiples contenedores)Alta DisponibilidadNo implementada (proyecto académico)No implementada (proyecto académico)Backuppg_dump manualpg_dump manualColas de MensajeríaTabla pending_messages en BDTabla pending_messages en BDCacheSin cache (simplicidad)Sin cache (simplicidad)Almacenamiento ArchivosSistema de archivos localSistema de archivos localCI/CDGit + scripts bash simplesGit + scripts bash simplesDesplieguedocker-compose updocker-compose upNetworkingDocker network bridgeDocker network bridgeSSL/TLSCertificado auto-firmadoCertificado auto-firmadoCumplimientoDemostración de conceptos HIPAADemostración de conceptos HIPAAComplejidad⭐⭐⭐ (Media)⭐⭐ (Baja)Tiempo de Setup2-3 horas1-2 horasCostoGratis (local)Gratis (local)

Arquitectura Detallada Simplificada
MediCare Portal - Arquitectura con Keycloak
Stack Tecnológico:
Frontend: React + React Router + Axios + Bootstrap
Backend: Node.js + Express + Passport.js + Keycloak adapter
Base de Datos: PostgreSQL 15
Autenticación: Keycloak 23.0 (en contenedor)
ORM: Sequelize
Contenedores: Docker + Docker Compose
Estructura del Proyecto:
medicare-portal/
├── docker-compose.yml
├── .env
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── contexts/AuthContext.js
│   │   └── App.js
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── database.js
│   │   └── keycloak.json
│   ├── middleware/
│   │   ├── auth.js
│   │   └── audit.js
│   ├── models/
│   │   ├── Patient.js
│   │   ├── Appointment.js
│   │   └── LabOrder.js
│   └── routes/
│       ├── patients.js
│       └── labOrders.js
└── keycloak/
    └── realm-export.json
Flujo de Autenticación:
El usuario accede a la aplicación React que detecta que no hay token válido y redirige al usuario a la página de login de Keycloak usando el protocolo OAuth 2.0 Authorization Code Flow. Keycloak muestra su interfaz de login donde el usuario ingresa credenciales. Si son correctas, Keycloak genera un authorization code y redirige de vuelta a la aplicación con este código en la URL. El frontend envía el authorization code al backend de Node.js, que lo intercambia con Keycloak por un access token JWT. El backend valida el token, extrae información del usuario y sus roles, y devuelve el token al frontend. El frontend almacena el token en sessionStorage y lo incluye en todas las peticiones subsecuentes. El backend valida cada token con Keycloak antes de procesar las peticiones.
Configuración Docker Compose:
Se despliegan cuatro contenedores: postgres para la base de datos, keycloak conectado a postgres para su propia persistencia, backend de Node.js que se comunica con keycloak y postgres, y frontend de React servido por nginx. Todos los contenedores están en la misma red Docker para comunicación interna.

LabResults System - Arquitectura con Encriptación Local
Stack Tecnológico:
Frontend: React + React Router + Axios + Material-UI
Backend: Node.js + Express + CryptoJS
Base de Datos: PostgreSQL 15
Encriptación: CryptoJS (AES-256-GCM)
Autenticación: JWT con bcrypt
ORM: Sequelize
Contenedores: Docker + Docker Compose
Estructura del Proyecto:
labresults-system/
├── docker-compose.yml
├── .env
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/AuthService.js
│   │   └── App.js
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── database.js
│   │   └── encryption.js
│   ├── middleware/
│   │   ├── jwt.js
│   │   └── audit.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   └── TestResult.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── patients.js
│   │   └── results.js
│   └── utils/
│       ├── encryption.js
│       └── logger.js
└── scripts/
    ├── generate-keys.js
    └── init-db.sql
Flujo de Autenticación:
El usuario ingresa username y password en el formulario de login del frontend. El frontend envía las credenciales al endpoint POST /api/auth/login del backend usando HTTPS. El backend busca el usuario en la base de datos y valida la contraseña usando bcrypt.compare contra el hash almacenado. Si las credenciales son válidas, el backend genera un JWT firmado con un secret almacenado en variables de entorno, incluyendo en el payload el ID del usuario, username y roles. El token se devuelve al frontend que lo almacena en localStorage. En cada petición subsecuente, el frontend incluye el token en el header Authorization Bearer. El backend tiene un middleware que valida el token, verifica la firma y la fecha de expiración, y extrae la información del usuario para usarla en las rutas protegidas.
Encriptación de Datos:
Cuando se registra un paciente, los campos sensibles como número de identificación, dirección y teléfono se encriptan antes de almacenarlos. Se usa CryptoJS con algoritmo AES-256-GCM. La clave de encriptación se almacena en variables de entorno y nunca se expone al frontend. Para cada dato a encriptar, se genera un vector de inicialización aleatorio que se almacena junto con el texto cifrado. Al recuperar datos, se desencriptan automáticamente antes de enviarlos al frontend solo si el usuario tiene permisos adecuados. Los resultados de laboratorio también se encriptan usando el mismo mecanismo.

Integración entre Sistemas Simplificada
Comunicación:
MediCare Portal se comunica con LabResults System mediante peticiones HTTP POST a un endpoint público /api/external/orders. Para autenticar estas peticiones, se usa un API Key compartido que ambos sistemas conocen, almacenado en variables de entorno. El API Key se envía en un header personalizado X-API-Key.
Envío de Orden de Laboratorio:
Cuando el médico crea una orden en MediCare Portal, el backend genera un JSON con la información de la orden incluyendo datos del paciente y exámenes solicitados. Este JSON se encripta usando una clave simétrica compartida entre ambos sistemas antes de enviarlo. El mensaje encriptado se envía mediante POST a LabResults System. Si la petición falla, se guarda en una tabla pending_messages en la base de datos con un campo retry_count. Un cron job ejecutado cada 5 minutos verifica esta tabla e intenta reenviar mensajes pendientes hasta 10 intentos.
Recepción y Procesamiento:
LabResults System recibe la petición, valida el API Key, desencripta el payload usando la clave compartida y procesa la orden creándola en su base de datos. Devuelve un response con status 200 y un ID de orden generado. Si algo falla, devuelve un código de error apropiado que MediCare Portal usa para decidir si reintentar.
Envío de Resultados:
Cuando los resultados están listos, LabResults System los encripta y los envía a un webhook configurado en MediCare Portal usando el mismo mecanismo de API Key. MediCare Portal recibe, valida, desencripta y asocia los resultados con la orden original.
