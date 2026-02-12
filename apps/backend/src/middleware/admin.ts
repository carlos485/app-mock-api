import type { Context, Next } from 'hono';

/**
 * Middleware de autenticación de admin
 * 
 * Verifica que la request incluya el API key correcto en el header X-Admin-Key
 */
export async function adminAuthMiddleware(c: Context, next: Next): Promise<Response | void> {
  const apiKey = c.req.header('X-Admin-Key');
  
  // Obtener el API key correcto de las variables de entorno
  const env = c.env as { ADMIN_API_KEY?: string };
  const validApiKey = env.ADMIN_API_KEY;

  if (!validApiKey) {
    console.error('ADMIN_API_KEY no está configurado en las variables de entorno');
    return c.json({ error: 'Error de configuración del servidor' }, 500);
  }

  if (!apiKey) {
    return c.json(
      { 
        error: 'No autorizado',
        message: 'API key requerida en el header X-Admin-Key'
      },
      401
    );
  }

  if (apiKey !== validApiKey) {
    return c.json(
      { 
        error: 'No autorizado',
        message: 'API key inválida'
      },
      401
    );
  }

  // API key válida, continuar
  await next();
}

/**
 * Middleware alternativo: Autenticación de admin por UID
 * 
 * Verifica que el usuario autenticado sea uno de los admin UIDs
 * configurados. Requiere que authMiddleware se haya ejecutado antes.
 */
export async function adminUidMiddleware(c: Context, next: Next): Promise<Response | void> {
  const user = c.get('user') as { uid: string } | undefined;

  if (!user) {
    return c.json(
      { 
        error: 'No autorizado',
        message: 'Debes estar autenticado para acceder a recursos de admin'
      },
      401
    );
  }

  // Obtener lista de admin UIDs de las variables de entorno
  const env = c.env as { ADMIN_UIDS?: string };
  const adminUidsString = env.ADMIN_UIDS;

  if (!adminUidsString) {
    console.error('ADMIN_UIDS no está configurado en las variables de entorno');
    return c.json({ error: 'Error de configuración del servidor' }, 500);
  }

  const adminUids = adminUidsString.split(',').map((uid) => uid.trim());

  if (!adminUids.includes(user.uid)) {
    return c.json(
      { 
        error: 'Acceso denegado',
        message: 'No tienes permisos de administrador'
      },
      403
    );
  }

  // Usuario es admin, continuar
  await next();
}
