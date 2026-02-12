import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { ZodError } from 'zod';

/**
 * Tipos de errores personalizados
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(400, message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} no encontrado`, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'No autorizado') {
    super(401, message, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Acceso denegado') {
    super(403, message, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

/**
 * Middleware de manejo de errores
 * 
 * Debe ser registrado como error handler en Hono
 */
export function errorHandler(err: Error, c: Context): Response {
  console.error('Error:', err);

  // Error de validación de Zod
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    return c.json(
      {
        error: 'Errores de validación',
        code: 'VALIDATION_ERROR',
        details: { errors },
      },
      400
    );
  }

  // Error personalizado de la app
  if (err instanceof AppError) {
    return c.json(
      {
        error: err.message,
        code: err.code,
        details: err.details,
      },
      err.statusCode as ContentfulStatusCode
    );
  }

  // Error de Firebase
  if ((err as any).code?.startsWith('auth/')) {
    return c.json(
      {
        error: 'Error de autenticación',
        code: (err as any).code,
      },
      401
    );
  }

  // Error genérico
  return c.json(
    {
      error: process.env.ENVIRONMENT === 'production' 
        ? 'Error interno del servidor' 
        : err.message,
      code: 'INTERNAL_ERROR',
    },
    500
  );
}

/**
 * Helper para lanzar errores
 */
export function throwError(
  statusCode: number,
  message: string,
  code?: string,
  details?: Record<string, unknown>
): never {
  throw new AppError(statusCode, message, code, details);
}

/**
 * Helper para verificar condiciones
 */
export function assert(
  condition: boolean,
  statusCode: number,
  message: string
): asserts condition {
  if (!condition) {
    throw new AppError(statusCode, message);
  }
}
