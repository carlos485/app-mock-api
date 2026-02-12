import type { Context, Next } from 'hono';

/**
 * Colores para logs en consola (desarrollo)
 */
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

/**
 * Obtener color según el status code
 */
function getStatusColor(status: number): string {
  if (status >= 500) return colors.red;
  if (status >= 400) return colors.yellow;
  if (status >= 300) return colors.cyan;
  if (status >= 200) return colors.green;
  return colors.gray;
}

/**
 * Formatear duración en ms
 */
function formatDuration(ms: number): string {
  if (ms < 1) return `${(ms * 1000).toFixed(0)}μs`;
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Log básico de request/response
 */
export interface LogEntry {
  timestamp: string;
  method: string;
  path: string;
  status: number;
  duration: number;
  ip?: string;
  userAgent?: string;
  userId?: string;
  error?: string;
}

/**
 * Middleware de logging
 */
export async function loggerMiddleware(c: Context, next: Next): Promise<void> {
  const startTime = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  
  // Headers útiles
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  const userAgent = c.req.header('user-agent') || 'unknown';
  
  // Usuario si está autenticado
  let userId: string | undefined;
  
  try {
    await next();
    
    // Obtener usuario después de la autenticación
    const user = c.get('user') as { uid: string } | undefined;
    userId = user?.uid;
  } catch (error) {
    // Error durante el procesamiento
    const duration = Date.now() - startTime;
    const status = c.res?.status || 500;
    
    logRequest({
      timestamp: new Date().toISOString(),
      method,
      path,
      status,
      duration,
      ip,
      userAgent,
      userId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    
    throw error;
  }
  
  // Request exitosa
  const duration = Date.now() - startTime;
  const status = c.res.status;
  
  logRequest({
    timestamp: new Date().toISOString(),
    method,
    path,
    status,
    duration,
    ip,
    userAgent,
    userId,
  });
}

/**
 * Función para loggear una request
 */
function logRequest(entry: LogEntry): void {
  const statusColor = getStatusColor(entry.status);
  const durationFormatted = formatDuration(entry.duration);
  
  // Log en consola (desarrollo)
  if (process.env.ENVIRONMENT !== 'production') {
    console.log(
      `${colors.gray}[${entry.timestamp}]${colors.reset} ` +
      `${colors.cyan}${entry.method}${colors.reset} ` +
      `${entry.path} ` +
      `${statusColor}${entry.status}${colors.reset} ` +
      `${colors.gray}${durationFormatted}${colors.reset}` +
      (entry.userId ? ` ${colors.magenta}user:${entry.userId}${colors.reset}` : '') +
      (entry.error ? ` ${colors.red}ERROR: ${entry.error}${colors.reset}` : '')
    );
  } else {
    // Log en producción (formato JSON)
    console.log(JSON.stringify(entry));
  }
}

/**
 * Middleware específico para loggear requests al mock server
 * 
 * Registra información adicional útil para debugging:
 * - shortId del endpoint
 * - Query params
 * - Headers relevantes
 * - Ejemplo que matcheó
 */
export async function mockServerLoggerMiddleware(c: Context, next: Next): Promise<void> {
  const startTime = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  const shortId = c.req.param('shortId');
  
  await next();
  
  const duration = Date.now() - startTime;
  const status = c.res.status;
  
  // Log específico para mock server
  const mockLog = {
    timestamp: new Date().toISOString(),
    type: 'mock-request',
    method,
    path,
    shortId,
    status,
    duration,
    queryParams: c.req.queries(),
    matchedExample: c.get('matchedExampleId') as string | undefined,
  };
  
  if (process.env.ENVIRONMENT !== 'production') {
    console.log(
      `${colors.blue}[MOCK]${colors.reset} ` +
      `${colors.cyan}${method}${colors.reset} ` +
      `/${shortId}/* ` +
      `${getStatusColor(status)}${status}${colors.reset} ` +
      `${colors.gray}${formatDuration(duration)}${colors.reset}`
    );
  } else {
    console.log(JSON.stringify(mockLog));
  }
}
