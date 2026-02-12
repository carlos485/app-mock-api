import { Hono } from 'hono';
import type { AuthUser } from '../../middleware/auth.js';
import { authMiddleware } from '../../middleware/auth.js';
import { verifyAndGetUser } from './auth.service.js';

type Env = {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_CLIENT_EMAIL: string;
  FIREBASE_PRIVATE_KEY: string;
  ADMIN_API_KEY: string;
  ALLOWED_ORIGINS?: string;
  ENVIRONMENT?: string;
};

type Variables = {
  user: AuthUser;
  isWhitelisted: boolean;
};

const auth = new Hono<{ Bindings: Env; Variables: Variables }>();

auth.use('*', authMiddleware);

auth.post('/verify', async (c) => {
  const user = c.get('user');

  const publicUser = await verifyAndGetUser(
    user.uid,
    user.email,
    user.name
  );

  return c.json({ user: publicUser });
});

export default auth;
