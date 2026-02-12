import { z } from 'zod';
import { isValidStatusCode } from '../constants/http-status.js';

/**
 * Schema para las condiciones de matching
 */
export const MatchConditionsSchema = z.object({
  queryParams: z.record(z.string(), z.string()).optional(),
  headers: z.record(z.string(), z.string()).optional(),
  body: z.any().optional(), // Acepta cualquier JSON
});

/**
 * Schema para la respuesta del ejemplo
 */
export const ExampleResponseSchema = z.object({
  statusCode: z
    .number()
    .int('Status code debe ser entero')
    .refine(isValidStatusCode, {
      message: 'Status code debe estar entre 100 y 599',
    }),
  body: z.any(), // Acepta cualquier JSON
  headers: z.record(z.string(), z.string()).optional(),
});

/**
 * Schema para Example en Firestore
 */
export const ExampleSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  endpointId: z.string().min(1, 'Endpoint ID es requerido'),
  
  // Nombre/descripción
  name: z.string().min(1, 'Nombre es requerido').max(200, 'Nombre muy largo'),
  
  // Condiciones de matching
  matchConditions: MatchConditionsSchema,
  
  // Respuesta
  response: ExampleResponseSchema,
  
  // Prioridad
  priority: z
    .number()
    .int('Prioridad debe ser entero')
    .positive('Prioridad debe ser positiva'),
  isDefault: z.boolean().default(false),
  
  // Soft-delete
  isDeleted: z.boolean().default(false),
  
  // Metadata
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
  deletedAt: z.date().or(z.string()).optional(),
});

/**
 * Schema para crear un Example
 */
export const CreateExampleSchema = z.object({
  name: z.string().min(1, 'Nombre es requerido').max(200),
  matchConditions: MatchConditionsSchema.optional().default({}),
  response: ExampleResponseSchema,
  priority: z.number().int().positive().optional(),
  isDefault: z.boolean().optional().default(false),
});

/**
 * Schema para actualizar un Example
 */
export const UpdateExampleSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  matchConditions: MatchConditionsSchema.optional(),
  response: ExampleResponseSchema.optional(),
  priority: z.number().int().positive().optional(),
  isDefault: z.boolean().optional(),
});

/**
 * Schema para reordenar ejemplos
 */
export const ReorderExamplesSchema = z.object({
  order: z.array(
    z.object({
      id: z.string(),
      priority: z.number().int().positive(),
    })
  ),
});
