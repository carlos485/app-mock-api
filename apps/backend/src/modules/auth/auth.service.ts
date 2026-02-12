import type { PublicUser } from 'shared';
import { getFirestore } from '../../config/firebase.js';
import { getUserByUid, createUser, updateUser } from './auth.repository.js';

export async function verifyAndGetUser(
  uid: string,
  email: string,
  name?: string
): Promise<PublicUser> {
  const db = getFirestore();
  const displayName = name || email.split('@')[0];

  const existingUser = await getUserByUid(db, uid);

  if (!existingUser) {
    const created = await createUser(db, { uid, email, displayName, isWhitelisted: false });
    return { uid: created.uid, email: created.email, displayName: created.displayName };
  }

  const hasChanges =
    existingUser.email !== email ||
    existingUser.displayName !== displayName;

  if (hasChanges) {
    const updated = await updateUser(db, uid, { email, displayName });
    return { uid: updated.uid, email: updated.email, displayName: updated.displayName };
  }

  return { uid: existingUser.uid, email: existingUser.email, displayName: existingUser.displayName };
}
