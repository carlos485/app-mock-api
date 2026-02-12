import type { Context, Next } from 'hono';
import { getAuth, getFirestore } from '../config/firebase.js';
import { COLLECTIONS } from '../utils/firestore.js';

/**
 * Tipos para el contexto extendido
 */
export interface AuthUser {
  uid: string;
  email: string;
  name?: string;
}

export interface AuthContext {
  user: AuthUser;
  isWhitelisted: boolean;
}

/**
 * Middleware de autenticación
 * 
 * Verifica el token JWT de Firebase Auth y valida que el usuario
 * esté en la whitelist.
 */
export async function authMiddleware(c: Context, next: Next): Promise<Response | void> {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'No autorizado - Token requerido' }, 401);
  }

  const idToken = authHeader.split('Bearer ')[1];

  if (!idToken) {
    return c.json({ error: 'No autorizado - Token inválido' }, 401);
  }

  try {
    // Verificar token con Firebase Auth
    const auth = getAuth();
    const decodedToken = await auth.verifyIdToken(idToken);

    // Extraer información del usuario
    const user: AuthUser = {
      uid: decodedToken.uid,
      email: decodedToken.email || '',
      name: decodedToken.name,
    };

    // Verificar whitelist en Firestore
    const db = getFirestore();
    const userDoc = await db.collection(COLLECTIONS.USERS).doc(user.uid).get();

    if (!userDoc.exists) {
      return c.json(
        { 
          error: 'No tienes permisos',
          message: 'Tu cuenta no está autorizada para usar esta aplicación'
        },
        403
      );
    }

    const userData = userDoc.data();
    
    if (!userData?.isWhitelisted) {
      return c.json(
        { 
          error: 'No tienes permisos',
          message: 'Tu cuenta no está autorizada para usar esta aplicación'
        },
        403
      );
    }

    // Adjuntar información del usuario al contexto
    c.set('user', user);
    c.set('isWhitelisted', true);

    await next();
  } catch (error) {
    console.error('Error en auth middleware:', error);
    
    if ((error as any).code === 'auth/id-token-expired') {
      return c.json({ error: 'Token expirado' }, 401);
    }
    
    if ((error as any).code === 'auth/argument-error') {
      return c.json({ error: 'Token inválido' }, 401);
    }

    return c.json({ error: 'Error de autenticación' }, 401);
  }
}

/**
 * Middleware opcional de autenticación
 * 
 * Similar al authMiddleware pero no falla si no hay token,
 * solo lo valida si está presente.
 */
export async function optionalAuthMiddleware(c: Context, next: Next): Promise<void> {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No hay token, continuar sin autenticar
    await next();
    return;
  }

  const idToken = authHeader.split('Bearer ')[1];

  try {
    const auth = getAuth();
    const decodedToken = await auth.verifyIdToken(idToken);

    const user: AuthUser = {
      uid: decodedToken.uid,
      email: decodedToken.email || '',
      name: decodedToken.name,
    };

    c.set('user', user);
  } catch (error) {
    // Token inválido, pero no fallar - continuar sin autenticar
    console.warn('Token inválido en optional auth:', error);
  }

  await next();
}
