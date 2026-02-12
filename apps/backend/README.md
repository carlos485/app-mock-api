# Backend - API Mocks Platform

API REST construida con Hono para Cloudflare Workers.

## Stack

- **Hono** (framework)
- **Cloudflare Workers** (runtime)
- **Firebase Admin SDK** (autenticación y Firestore)
- **Zod** (validación)
- **TypeScript**

## Estructura

```
src/
├── config/
│   ├── firebase.ts        # Configuración de Firebase Admin
│   └── cors.ts            # Configuración de CORS
├── middleware/
│   ├── auth.ts            # JWT verification + whitelist
│   ├── admin.ts           # API key validation
│   ├── rate-limit.ts      # Rate limiting
│   ├── logger.ts          # Request logging
│   └── error-handler.ts   # Error handling global
├── modules/
│   ├── auth/              # Autenticación
│   ├── endpoints/         # CRUD endpoints
│   ├── examples/          # CRUD ejemplos
│   ├── admin/             # Gestión de whitelist
│   └── mock-server/       # Servidor público de mocks
├── utils/
│   └── firestore.ts       # Helpers de Firestore
├── types/                 # Tipos TypeScript
└── index.ts               # Entry point
```

## Configuración

### 1. Variables de entorno (desarrollo local)

```bash
# Copiar archivo de ejemplo
cp .dev.vars.example .dev.vars

# Editar .dev.vars con tus credenciales de Firebase
```

### 2. Firebase Project

Necesitas un proyecto de Firebase con:
- **Firestore** activado
- **Authentication** con Google habilitado
- **Service Account** (para Admin SDK)

Pasos:
1. Ve a Firebase Console → Project Settings → Service Accounts
2. Genera una nueva private key (descarga el JSON)
3. Copia los valores al archivo `.dev.vars`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`

### 3. Admin API Key

Genera una API key segura para operaciones de admin:

```bash
# Ejemplo: generar con openssl
openssl rand -base64 32

# Agrega el resultado a .dev.vars como ADMIN_API_KEY
```

## Desarrollo

```bash
# Instalar dependencias (desde el root del monorepo)
cd ../.. && pnpm install

# Configurar variables (.dev.vars)
cd apps/backend
cp .dev.vars.example .dev.vars
# Editar .dev.vars con tus credenciales

# Iniciar dev server
pnpm dev:backend
```

La API estará disponible en http://localhost:8787

## Endpoints

### Públicos
- `GET /` - Info de la API
- `GET /health` - Health check
- `ALL /m/:shortId/*` - Mock server

### API Privada (requieren autenticación)
- `POST /api/auth/verify` - Verificar token + whitelist
- `GET /api/endpoints` - Listar endpoints
- `POST /api/endpoints` - Crear endpoint
- `GET /api/endpoints/:id` - Obtener endpoint
- `PUT /api/endpoints/:id` - Actualizar endpoint
- `PATCH /api/endpoints/:id/toggle` - Habilitar/deshabilitar
- `DELETE /api/endpoints/:id` - Soft-delete endpoint
- `GET /api/endpoints/:id/examples` - Listar ejemplos
- `POST /api/endpoints/:id/examples` - Crear ejemplo
- `PUT /api/endpoints/:id/examples/:exampleId` - Actualizar ejemplo
- `PATCH /api/endpoints/:id/examples/reorder` - Reordenar prioridades
- `DELETE /api/endpoints/:id/examples/:exampleId` - Soft-delete ejemplo

### Admin (requieren API key en header `X-Admin-Key`)
- `POST /api/admin/whitelist/add` - Agregar emails a whitelist
- `POST /api/admin/whitelist/remove` - Remover emails
- `GET /api/admin/whitelist/list` - Listar usuarios

## Deploy a Cloudflare Workers

### 1. Configurar secrets

```bash
# Ejecutar en orden:
wrangler secret put ADMIN_API_KEY
wrangler secret put FIREBASE_PROJECT_ID
wrangler secret put FIREBASE_CLIENT_EMAIL
wrangler secret put FIREBASE_PRIVATE_KEY

# Opcional (para auth de admin por UID)
wrangler secret put ADMIN_UIDS
```

### 2. Deploy

```bash
# Deploy a producción
pnpm deploy

# Deploy a staging
wrangler deploy --env staging

# Deploy a development
wrangler deploy --env development
```

## Testing

```bash
# Health check
curl http://localhost:8787/health

# Test de admin (requiere API key)
curl -H "X-Admin-Key: tu-api-key" http://localhost:8787/api/admin/test

# Test de autenticación (requiere token de Firebase)
curl -H "Authorization: Bearer tu-id-token" http://localhost:8787/api/test
```

## Middleware

### Rate Limiting
- **Mock Server**: 60 requests/minuto por IP
- **API**: 100 requests/minuto por usuario
- **Admin**: 20 requests/minuto

### CORS
Configurado dinámicamente según `ALLOWED_ORIGINS`.  
En desarrollo permite localhost automáticamente.

### Logger
Logs en formato JSON en producción, coloridos en desarrollo.

## Troubleshooting

### Error: "Firebase not initialized"
Verifica que las variables `FIREBASE_*` estén configuradas correctamente.

### Error: "API key requerida"
Las rutas `/api/admin/*` requieren el header `X-Admin-Key`.

### Error: "No autorizado"
Las rutas `/api/*` (excepto admin) requieren un token JWT válido de Firebase Auth.
