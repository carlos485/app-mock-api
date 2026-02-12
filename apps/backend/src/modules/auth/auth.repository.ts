import type * as admin from 'firebase-admin';
import type { Firestore } from 'firebase-admin/firestore';
import type { User, CreateUser, UpdateUser } from 'shared';
import { COLLECTIONS, docToObject } from '../../utils/firestore.js';

export async function getUserByUid(
    db: Firestore,
    uid: string
): Promise<User | null> {
    const doc = await db.collection(COLLECTIONS.USERS).doc(uid).get();
    return docToObject<User>(doc);
}

export async function createUser(
    db: Firestore,
    data: CreateUser
): Promise<User> {
    const now = new Date();
    const userData: User = {
        ...data,
        createdAt: now,
        updatedAt: now,
    };

    await db.collection(COLLECTIONS.USERS).doc(data.uid).set(userData);

    return userData;
}

export async function updateUser(
    db: Firestore,
    uid: string,
    data: UpdateUser
): Promise<User> {
    const ref = db.collection(COLLECTIONS.USERS).doc(uid);

    const updateData = {
        ...data,
        updatedAt: new Date(),
    };

    await ref.update(updateData as admin.firestore.UpdateData<User>);

    const updated = await ref.get();
    const user = docToObject<User>(updated);

    if (!user) {
        throw new Error(`Usuario con uid ${uid} no encontrado tras actualizar`);
    }

    return user;
}
