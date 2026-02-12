/**
 * EJEMPLOS DE USO DEL PACKAGE SHARED
 * 
 * Este archivo muestra cómo usar los schemas, tipos y constantes.
 * NO se ejecuta, es solo para referencia.
 */

import {
  // Constantes
  HTTP_METHODS,
  HTTP_STATUS,
  isValidHttpMethod,
  isValidStatusCode,
  
  // Schemas
  EndpointSchema,
  CreateEndpointSchema,
  ExampleSchema,
  CreateExampleSchema,
  
  // Tipos
  type Endpoint,
  type CreateEndpoint,
  type Example,
  type User,
} from './index.js';

// ============================================================================
// EJEMPLO 1: Validar un endpoint con Zod
// ============================================================================

const endpointData = {
  method: 'GET',
  path: '/users/{id}',
  isEnabled: true,
};

const result = CreateEndpointSchema.safeParse(endpointData);

if (result.success) {
  console.log('✅ Endpoint válido:', result.data);
  const endpoint: CreateEndpoint = result.data;
} else {
  console.log('❌ Errores de validación:', result.error.errors);
}

// ============================================================================
// EJEMPLO 2: Usar constantes
// ============================================================================

// Verificar si un método es válido
if (isValidHttpMethod('GET')) {
  console.log('GET es un método válido');
}

// Iterar sobre métodos soportados
HTTP_METHODS.forEach((method) => {
  console.log(`Método soportado: ${method}`);
});

// Usar status codes
const statusCode = HTTP_STATUS.OK; // 200
if (isValidStatusCode(statusCode)) {
  console.log(`${statusCode} es un status code válido`);
}

// ============================================================================
// EJEMPLO 3: Crear un ejemplo con matching conditions
// ============================================================================

const exampleData = {
  name: 'Usuario con id=123',
  matchConditions: {
    queryParams: {
      id: '123',
    },
  },
  response: {
    statusCode: 200,
    body: {
      id: 123,
      name: 'John Doe',
      email: 'john@example.com',
    },
  },
};

const exampleResult = CreateExampleSchema.safeParse(exampleData);

if (exampleResult.success) {
  console.log('✅ Ejemplo válido:', exampleResult.data);
}

// ============================================================================
// EJEMPLO 4: Type-safety con TypeScript
// ============================================================================

// Esto compila ✅
const validUser: User = {
  uid: '123',
  email: 'test@example.com',
  displayName: 'Test User',
  isWhitelisted: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Esto NO compila ❌ (descomentar para ver el error)
// const invalidUser: User = {
//   uid: '123',
//   email: 'invalid-email', // ❌ debe ser email válido
//   displayName: '', // ❌ no puede estar vacío
// };

// ============================================================================
// EJEMPLO 5: Usar en funciones con tipos
// ============================================================================

function processEndpoint(endpoint: Endpoint): void {
  console.log(`Processing ${endpoint.method} ${endpoint.path}`);
  console.log(`Enabled: ${endpoint.isEnabled}`);
  console.log(`Public URL: ${endpoint.publicUrl}`);
}

function validateAndProcessExample(data: unknown): void {
  const result = CreateExampleSchema.safeParse(data);
  
  if (!result.success) {
    console.error('Validation failed:', result.error.errors);
    return;
  }
  
  const example: CreateExample = result.data;
  console.log(`Processing example: ${example.name}`);
}

// ============================================================================
// EJEMPLO 6: Transformaciones automáticas
// ============================================================================

import { AddToWhitelistSchema } from './index.js';

// El schema transforma string a array automáticamente
const singleEmail = AddToWhitelistSchema.parse({
  emails: 'user@example.com',
});
console.log(singleEmail.emails); // ['user@example.com']

const multipleEmails = AddToWhitelistSchema.parse({
  emails: ['user1@example.com', 'user2@example.com'],
});
console.log(multipleEmails.emails); // ['user1@example.com', 'user2@example.com']
