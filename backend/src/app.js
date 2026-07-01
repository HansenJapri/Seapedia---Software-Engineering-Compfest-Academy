/** Perakitan aplikasi Express (wiring middleware, rute, Swagger, error handler). */
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const buildSessionMiddleware = require('./config/session');
const { attachUser } = require('./middlewares/auth');
const { securityHeaders } = require('./middlewares/security');
const { notFoundHandler, errorHandler } = require('./middlewares/error');
const apiRoutes = require('./routes');
const openapiSpec = require('./docs/openapi');

function createApp() {
  const app = express();

  app.disable('x-powered-by');

  // Header keamanan HTTP dasar (Level 7) pada semua respons.
  app.use(securityHeaders);

  // CORS dengan kredensial agar cookie sesi terkirim dari frontend (Vite).
  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  // Sesi -> lalu tempelkan pengguna saat ini (berbasis sesi) ke setiap request.
  app.use(buildSessionMiddleware());
  app.use(attachUser);

  // Dokumentasi API interaktif.
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));

  // Rute API.
  app.use('/api', apiRoutes);

  // 404 + error handler terpusat (selalu paling akhir).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
