import { z } from 'zod';
import { HTTP_METHODS } from '../constants/http-methods.js';

/**
 * Schema para Endpoint en Firestore
 */
export const EndpointSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  userId: z.string().min(1, 'User ID es requerido'),
  
  // Configuración del endpoint
  method: z.enum(HTTP_METHODS, {
    errorMap: () => ({ message: 'Método HTTP inválido' }),
  }),
  path: z
    .string()
    .min(1, 'Path es requerido')
    .regex(/^\//, 'Path debe empezar con /')
    .refine(
      (path) => {
        // Validar que las path variables usen la sintaxis correcta {varName}
        const pathVarRegex = /\{[a-zA-Z][a-zA-Z0-9_]*\}/g;
        const invalidVars = path.match(/\{[^}]*\}/g)?.filter(
          (v) => !pathVarRegex.test(v)
        );
        return !invalidVars || invalidVars.length === 0;
      },
      { message: 'Path variables deben usar sintaxis {varName}' }
    ),
  
  // Estado
  isEnabled: z.boolean().default(true),
  isDeleted: z.boolean().default(false),
  
  // URL pública
  shortId: z
    .string()
    .length(8, 'Short ID debe tener 8 caracteres')
    .regex(/^[a-z0-9]+$/, 'Short ID solo puede contener letras minúsculas y números'),
  publicUrl: z.string().url('URL pública inválida'),
  
  // Metadata
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
  deletedAt: z.date().or(z.string()).optional(),
});

/**
 * Schema para crear un Endpoint
 */
export const CreateEndpointSchema = z.object({
  method: z.enum(HTTP_METHODS),
  path: z
    .string()
    .min(1, 'Path es requerido')
    .regex(/^\//, 'Path debe empezar con /'),
  isEnabled: z.boolean().optional().default(true),
});

/**
 * Schema para actualizar un Endpoint
 */
export const UpdateEndpointSchema = z.object({
  method: z.enum(HTTP_METHODS).optional(),
  path: z
    .string()
    .min(1)
    .regex(/^\//)
    .optional(),
  isEnabled: z.boolean().optional(),
});

/**
 * Schema para toggle (habilitar/deshabilitar)
 */
export const ToggleEndpointSchema = z.object({
  isEnabled: z.boolean(),
});
