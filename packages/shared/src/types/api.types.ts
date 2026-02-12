import type {
  Endpoint,
  Example,
  PublicUser,
  WhitelistOperationResponse,
} from './schemas.types.js';

/**
 * Respuestas estándar de la API
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Auth API
 */
export interface AuthVerifyResponse {
  user: PublicUser;
}

/**
 * Endpoints API
 */
export interface ListEndpointsResponse {
  endpoints: Endpoint[];
  total: number;
  page: number;
}

export interface GetEndpointResponse {
  endpoint: Endpoint;
  examples: Example[];
}

export interface CreateEndpointResponse {
  endpoint: Endpoint;
}

export interface UpdateEndpointResponse {
  endpoint: Endpoint;
}

export interface ToggleEndpointResponse {
  endpoint: Endpoint;
  isEnabled: boolean;
}

export interface DeleteEndpointResponse {
  success: boolean;
  deletedAt: string;
}

/**
 * Examples API
 */
export interface ListExamplesResponse {
  examples: Example[];
}

export interface CreateExampleResponse {
  example: Example;
}

export interface UpdateExampleResponse {
  example: Example;
}

export interface ReorderExamplesResponse {
  examples: Example[];
}

export interface DeleteExampleResponse {
  success: boolean;
  deletedAt: string;
}

/**
 * Admin API
 */
export interface AddToWhitelistResponse extends WhitelistOperationResponse {}

export interface RemoveFromWhitelistResponse extends WhitelistOperationResponse {}

export interface ListWhitelistResponse {
  users: PublicUser[];
  total: number;
}

/**
 * Mock Server API
 */
export interface MockNotFoundResponse {
  error: string;
}

/**
 * Error responses
 */
export interface ErrorResponse {
  error: string;
  code?: string;
  details?: Record<string, unknown>;
}
