/**
 * HTTP Methods soportados para los endpoints
 */
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export type HttpMethod = typeof HTTP_METHODS[number];

/**
 * Verificar si un string es un HTTP method válido
 */
export function isValidHttpMethod(method: string): method is HttpMethod {
  return HTTP_METHODS.includes(method as HttpMethod);
}
