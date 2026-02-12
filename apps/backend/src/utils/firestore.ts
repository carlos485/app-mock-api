import type * as admin from 'firebase-admin';

/**
 * Nombres de colecciones
 */
export const COLLECTIONS = {
  USERS: 'users',
  ENDPOINTS: 'endpoints',
  EXAMPLES: 'examples',
} as const;

/**
 * Convertir Firestore Timestamp a Date
 */
export function timestampToDate(timestamp: admin.firestore.Timestamp | Date | string): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  
  if (typeof timestamp === 'string') {
    return new Date(timestamp);
  }
  
  // Firestore Timestamp
  return (timestamp as admin.firestore.Timestamp).toDate();
}

/**
 * Convertir documento de Firestore a objeto plano
 */
export function docToObject<T>(doc: admin.firestore.DocumentSnapshot): T | null {
  if (!doc.exists) {
    return null;
  }

  const data = doc.data();
  if (!data) {
    return null;
  }

  // Convertir timestamps a Date
  const result: any = { ...data, id: doc.id };
  
  Object.keys(result).forEach((key) => {
    const value = result[key];
    if (value && typeof value === 'object' && '_seconds' in value) {
      result[key] = timestampToDate(value as admin.firestore.Timestamp);
    }
  });

  return result as T;
}

/**
 * Convertir query snapshot a array de objetos
 */
export function queryToArray<T>(snapshot: admin.firestore.QuerySnapshot): T[] {
  return snapshot.docs
    .map((doc) => docToObject<T>(doc))
    .filter((item): item is T => item !== null);
}

/**
 * Generar short ID único (8 caracteres)
 */
export function generateShortId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Verificar si un shortId existe
 */
export async function isShortIdUnique(
  db: admin.firestore.Firestore,
  shortId: string
): Promise<boolean> {
  const snapshot = await db
    .collection(COLLECTIONS.ENDPOINTS)
    .where('shortId', '==', shortId)
    .limit(1)
    .get();

  return snapshot.empty;
}

/**
 * Generar shortId único (con retry si hay colisión)
 */
export async function generateUniqueShortId(
  db: admin.firestore.Firestore,
  maxRetries = 5
): Promise<string> {
  for (let i = 0; i < maxRetries; i++) {
    const shortId = generateShortId();
    const isUnique = await isShortIdUnique(db, shortId);
    
    if (isUnique) {
      return shortId;
    }
  }

  throw new Error('No se pudo generar un shortId único');
}

/**
 * Verificar si un documento existe
 */
export async function documentExists(
  db: admin.firestore.Firestore,
  collection: string,
  docId: string
): Promise<boolean> {
  const doc = await db.collection(collection).doc(docId).get();
  return doc.exists;
}

/**
 * Obtener el siguiente número de prioridad disponible
 */
export async function getNextPriority(
  db: admin.firestore.Firestore,
  endpointId: string
): Promise<number> {
  const snapshot = await db
    .collection(COLLECTIONS.EXAMPLES)
    .where('endpointId', '==', endpointId)
    .where('isDeleted', '==', false)
    .orderBy('priority', 'desc')
    .limit(1)
    .get();

  if (snapshot.empty) {
    return 1;
  }

  const lastExample = snapshot.docs[0].data();
  return (lastExample.priority || 0) + 1;
}
