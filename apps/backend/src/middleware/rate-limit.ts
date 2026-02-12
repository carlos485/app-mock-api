import type { Context, Next } from 'hono';

/**
 * Store simple en memoria para rate limiting
 * 
 * NOTA: En producción, Cloudflare Workers tiene rate limiting nativo
 * que es más robusto. Este es un fallback simple.
 */
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Limpiar entradas expiradas del store
 */
function cleanupExpiredEntries(): void {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Configuración de rate limiting
 */
export interface RateLimitConfig {
  windowMs: number;  // Ventana de tiempo en ms
  maxRequests: number;  // Máximo de requests en la ventana
  keyGenerator?: (c: Context) => string;  // Generador de key personalizado
  skipSuccessfulRequests?: boolean;  // No contar requests exitosas
  message?: string;  // Mensaje de error personalizado
}

/**
 * Rate limit por IP (para rutas públicas como el mock server)
 */
export function rateLimitByIp(config: RateLimitConfig) {
  return async (c: Context, next: Next): Promise<Response | void> => {
    // Limpiar entradas expiradas periódicamente
    if (Math.random() < 0.01) { // 1% de probabilidad
      cleanupExpiredEntries();
    }

    // Obtener identificador (IP o custom key)
    const key = config.keyGenerator 
      ? config.keyGenerator(c)
      : c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';

    const now = Date.now();
    const entry = rateLimitStore.get(key);

    if (!entry || now > entry.resetAt) {
      // Nueva ventana de tiempo
      rateLimitStore.set(key, {
        count: 1,
        resetAt: now + config.windowMs,
      });
      await next();
      return;
    }

    if (entry.count >= config.maxRequests) {
      // Límite excedido
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      
      return c.json(
        {
          error: 'Too Many Requests',
          message: config.message || 'Has excedido el límite de requests. Intenta más tarde.',
          retryAfter,
        },
        429,
        {
          'Retry-After': retryAfter.toString(),
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(entry.resetAt).toISOString(),
        }
      );
    }

    // Incrementar contador
    entry.count++;
    
    await next();

    // Si se configura para no contar requests exitosas y fue exitosa, decrementar
    if (config.skipSuccessfulRequests && c.res.status < 400) {
      entry.count--;
    }
  };
}

/**
 * Rate limit por usuario autenticado
 */
export function rateLimitByUser(config: RateLimitConfig) {
  return async (c: Context, next: Next): Promise<Response | void> => {
    const user = c.get('user') as { uid: string } | undefined;

    if (!user) {
      // No hay usuario, saltar rate limiting
      await next();
      return;
    }

    // Usar UID del usuario como key
    const customConfig = {
      ...config,
      keyGenerator: () => `user:${user.uid}`,
    };

    return rateLimitByIp(customConfig)(c, next);
  };
}

/**
 * Rate limit preconfigurado para el mock server público
 */
export const mockServerRateLimit = rateLimitByIp({
  windowMs: 60 * 1000, // 1 minuto
  maxRequests: 60, // 60 requests por minuto por IP
  message: 'Demasiadas requests al mock server. Intenta más tarde.',
});

/**
 * Rate limit preconfigurado para rutas de API privadas
 */
export const apiRateLimit = rateLimitByUser({
  windowMs: 60 * 1000, // 1 minuto
  maxRequests: 100, // 100 requests por minuto por usuario
  skipSuccessfulRequests: true,
  message: 'Demasiadas requests a la API. Intenta más tarde.',
});

/**
 * Rate limit preconfigurado para rutas de admin
 */
export const adminRateLimit = rateLimitByIp({
  windowMs: 60 * 1000, // 1 minuto
  maxRequests: 20, // 20 requests por minuto
  message: 'Demasiadas requests de admin. Intenta más tarde.',
});
