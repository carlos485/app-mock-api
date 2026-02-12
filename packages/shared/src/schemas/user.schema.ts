import { z } from 'zod';

/**
 * Schema para User en Firestore
 */
export const UserSchema = z.object({
  uid: z.string().min(1, 'UID es requerido'),
  email: z.string().email('Email inválido'),
  displayName: z.string().min(1, 'Display name es requerido'),
  isWhitelisted: z.boolean().default(false),
  createdAt: z.date().or(z.string()), // Firestore Timestamp o ISO string
  updatedAt: z.date().or(z.string()),
});

/**
 * Schema para crear un User (sin timestamps)
 */
export const CreateUserSchema = UserSchema.omit({
  createdAt: true,
  updatedAt: true,
});

/**
 * Schema para actualizar un User (campos opcionales)
 */
export const UpdateUserSchema = UserSchema.partial().omit({
  uid: true, // No se puede cambiar el UID
  createdAt: true,
});

/**
 * Schema para datos públicos del User (sin info sensible)
 */
export const PublicUserSchema = UserSchema.pick({
  uid: true,
  email: true,
  displayName: true,
});
