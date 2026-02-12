/**
 * Configuración de CORS
 */

/**
 * Obtener los orígenes permitidos desde las variables de entorno
 */
export function getAllowedOrigins(env: { ALLOWED_ORIGINS?: string }): string[] {
  if (!env.ALLOWED_ORIGINS) {
    // Development: permitir localhost
    return ['http://localhost:5173', 'http://localhost:3000'];
  }

  return env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim());
}

/**
 * Verificar si un origen está permitido
 */
export function isOriginAllowed(origin: string | null, allowedOrigins: string[]): boolean {
  if (!origin) return false;

  // En desarrollo, permitir cualquier localhost
  if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
    return true;
  }

  return allowedOrigins.includes(origin);
}

/**
 * Opciones de CORS por defecto
 */
export const DEFAULT_CORS_OPTIONS = {
  credentials: true,
  maxAge: 86400, // 24 horas
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Admin-Key',
  ],
};
