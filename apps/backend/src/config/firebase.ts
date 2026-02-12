import * as admin from 'firebase-admin';

/**
 * Inicializar Firebase Admin SDK
 * 
 * En Cloudflare Workers, las credenciales vienen de variables de entorno
 */
export function initializeFirebase(env: {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_CLIENT_EMAIL: string;
  FIREBASE_PRIVATE_KEY: string;
}): void {
  // Verificar si ya está inicializado
  if (admin.apps.length > 0) {
    return;
  }

  // Formatear la private key (Cloudflare Workers escapa los \n)
  const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: privateKey,
    }),
  });
}

/**
 * Obtener instancia de Firestore
 */
export function getFirestore(): admin.firestore.Firestore {
  return admin.firestore();
}

/**
 * Obtener instancia de Auth
 */
export function getAuth(): admin.auth.Auth {
  return admin.auth();
}

/**
 * Obtener timestamp de Firestore
 */
export function getTimestamp(): admin.firestore.FieldValue {
  return admin.firestore.FieldValue.serverTimestamp();
}

/**
 * Verificar si Firebase está inicializado
 */
export function isFirebaseInitialized(): boolean {
  return admin.apps.length > 0;
}
