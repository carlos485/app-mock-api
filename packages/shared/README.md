# Shared Package

Schemas Zod, tipos TypeScript y constantes compartidas entre frontend y backend.

## 📦 Contenido

### Constantes
- **HTTP Methods**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **HTTP Status Codes**: Códigos comunes y utilidades de validación

### Schemas Zod
- **UserSchema**: Validación de usuarios
- **EndpointSchema**: Validación de endpoints
- **ExampleSchema**: Validación de ejemplos de respuestas
- **AdminSchema**: Validación de operaciones de whitelist

### Tipos TypeScript
Todos los tipos están inferidos automáticamente de los schemas Zod, garantizando consistencia entre validación en runtime y type-checking.

## 🚀 Uso

```typescript
// Importar constantes
import { HTTP_METHODS, HTTP_STATUS } from 'shared';

// Importar schemas para validación
import { EndpointSchema, CreateEndpointSchema } from 'shared';

// Importar tipos para TypeScript
import type { Endpoint, CreateEndpoint, User } from 'shared';

// Validar datos
const result = CreateEndpointSchema.safeParse(data);
if (result.success) {
  const endpoint: CreateEndpoint = result.data;
}

// Usar tipos
const user: User = {
  uid: '123',
  email: 'test@example.com',
  displayName: 'Test User',
  isWhitelisted: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};
```

## 📁 Estructura

```
src/
├── constants/
│   ├── http-methods.ts    # HTTP methods y validación
│   └── http-status.ts     # Status codes y utilidades
├── schemas/
│   ├── user.schema.ts     # Schemas de User
│   ├── endpoint.schema.ts # Schemas de Endpoint
│   ├── example.schema.ts  # Schemas de Example
│   └── admin.schema.ts    # Schemas de Admin API
├── types/
│   ├── schemas.types.ts   # Tipos inferidos de schemas
│   └── api.types.ts       # Tipos de API requests/responses
└── index.ts               # Exports principales
```

## ✨ Features

- ✅ Validación en runtime con Zod
- ✅ Type-safety con TypeScript
- ✅ Schemas reutilizables en frontend y backend
- ✅ Transformaciones automáticas de datos
- ✅ Mensajes de error descriptivos
