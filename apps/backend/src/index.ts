import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { initializeFirebase, isFirebaseInitialized } from './config/firebase.js';
import { getAllowedOrigins, DEFAULT_CORS_OPTIONS } from './config/cors.js';
import { loggerMiddleware, mockServerLoggerMiddleware } from './middleware/logger.js';
import { errorHandler } from './middleware/error-handler.js';
// import { authMiddleware } from './middleware/auth.js';
import { adminAuthMiddleware } from './middleware/admin.js';
import { mockServerRateLimit, apiRateLimit, adminRateLimit } from './middleware/rate-limit.js';
import authRoutes from './modules/auth/auth.routes.js';

/**
 * Tipos de variables de entorno
 */
interface Env {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_CLIENT_EMAIL: string;
  FIREBASE_PRIVATE_KEY: string;
  ADMIN_API_KEY: string;
  ALLOWED_ORIGINS?: string;
  ENVIRONMENT?: string;
}

/**
 * Crear y configurar la aplicación Hono
 */
const app = new Hono<{ Bindings: Env }>();

/**
 * Error handler global
 */
app.onError(errorHandler);

/**
 * Middleware global: Inicializar Firebase
 */
app.use('*', async (c, next) => {
  const env = c.env;

  if (!isFirebaseInitialized()) {
    try {
      initializeFirebase({
        FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
        FIREBASE_CLIENT_EMAIL: env.FIREBASE_CLIENT_EMAIL,
        FIREBASE_PRIVATE_KEY: env.FIREBASE_PRIVATE_KEY,
      });
    } catch (error) {
      console.error('Error al inicializar Firebase:', error);
      return c.json({ error: 'Error de configuración del servidor' }, 500);
    }
  }

  await next();
});

/**
 * Middleware global: CORS
 */
app.use('*', async (c, next) => {
  const env = c.env;
  const allowedOrigins = getAllowedOrigins(env);
  const origin = c.req.header('origin');

  // Configurar CORS dinámico
  const corsMiddleware = cors({
    origin: origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0],
    credentials: DEFAULT_CORS_OPTIONS.credentials,
    maxAge: DEFAULT_CORS_OPTIONS.maxAge,
    allowMethods: DEFAULT_CORS_OPTIONS.allowMethods,
    allowHeaders: DEFAULT_CORS_OPTIONS.allowHeaders,
  });

  return corsMiddleware(c, next);
});

/**
 * Middleware global: Logger
 */
app.use('*', loggerMiddleware);

/**
 * Ruta raíz - Info de la API
 */
app.get('/', (c) => {
  return c.json({
    name: 'API Mocks Platform',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: 'GET /health',
      api: {
        auth: 'POST /api/auth/verify',
        endpoints: '/api/endpoints',
        examples: '/api/endpoints/:id/examples',
      },
      admin: {
        whitelist: '/api/admin/whitelist',
      },
      mocks: 'ALL /m/:shortId/*',
    },
  });
});

/**
 * Health check
 */
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    firebase: isFirebaseInitialized(),
  });
});

/**
 * Rutas API privadas (requieren autenticación)
 */
const api = new Hono<{ Bindings: Env; Variables: { user: { uid: string } | undefined } }>();

// Rate limiting para API
api.use('*', apiRateLimit);

// Test endpoint (sin autenticación por ahora)
api.get('/test', (c) => {
  return c.json({
    message: 'API route working',
    authenticated: !!c.get('user'),
  });
});

api.route('/auth', authRoutes);

// Montar rutas API
app.route('/api', api);

/**
 * Rutas de Admin (requieren API key)
 */
const admin = new Hono<{ Bindings: Env }>();

// Rate limiting para admin
admin.use('*', adminRateLimit);

// Autenticación de admin
admin.use('*', adminAuthMiddleware);

// Test endpoint de admin
admin.get('/test', (c) => {
  return c.json({
    message: 'Admin route working',
    timestamp: new Date().toISOString(),
  });
});

// Montar rutas admin
app.route('/api/admin', admin);

/**
 * Mock Server público (sin autenticación)
 */
const mocks = new Hono<{ Bindings: Env }>();

// Logger específico para mocks
mocks.use('*', mockServerLoggerMiddleware);

// Rate limiting para mocks
mocks.use('*', mockServerRateLimit);

// Endpoint catch-all para mocks
mocks.all('/:shortId/*', (c) => {
  const shortId = c.req.param('shortId');
  const path = c.req.path.replace(`/m/${shortId}`, '') || '/';

  return c.json({
    message: 'Mock server endpoint (implementation pending)',
    shortId,
    path,
    method: c.req.method,
    queryParams: c.req.queries(),
  });
});

// Montar rutas de mocks
app.route('/m', mocks);

/**
 * 404 handler
 */
app.notFound((c) => {
  return c.json(
    {
      error: 'Not Found',
      message: 'El endpoint solicitado no existe',
      path: c.req.path,
    },
    404
  );
});

/**
 * Export para Cloudflare Workers
 */
export default app;
