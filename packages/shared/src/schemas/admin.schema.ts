import { z } from 'zod';

/**
 * Schema para agregar emails a la whitelist
 */
export const AddToWhitelistSchema = z.object({
  emails: z
    .union([
      z.string().email('Email inválido'),
      z.array(z.string().email('Email inválido')),
    ])
    .transform((val) => (Array.isArray(val) ? val : [val])),
});

/**
 * Schema para remover emails de la whitelist
 */
export const RemoveFromWhitelistSchema = z.object({
  emails: z
    .union([
      z.string().email('Email inválido'),
      z.array(z.string().email('Email inválido')),
    ])
    .transform((val) => (Array.isArray(val) ? val : [val])),
});

/**
 * Schema para resultado de operación de whitelist
 */
export const WhitelistOperationResultSchema = z.object({
  email: z.string().email(),
  status: z.enum(['updated', 'pre-registered', 'removed', 'not-found']),
});

/**
 * Schema para respuesta de operaciones de whitelist
 */
export const WhitelistOperationResponseSchema = z.object({
  success: z.boolean(),
  results: z.array(WhitelistOperationResultSchema),
});
