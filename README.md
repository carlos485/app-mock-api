# API Mocks Platform

Plataforma multi-usuario para crear y gestionar API mocks con URLs públicas.

## 📋 Características

- 🔐 Autenticación con Google OAuth + whitelist
- 🎯 CRUD completo de endpoints (GET, POST, PUT, PATCH, DELETE)
- 📝 Sistema de ejemplos con prioridad y matching
- 🌐 URLs públicas para cada mock
- ⚡ Rate limiting y logs
- 🗑️ Soft-delete para auditoría

## 🏗️ Estructura del proyecto

```
app-mock-api/
├── apps/
│   ├── frontend/    # React + Vite + Park UI
│   └── backend/     # Hono API (Cloudflare Workers)
└── packages/
    └── shared/      # Schemas Zod y tipos TypeScript
```

## 🛠️ Stack Tecnológico

**Frontend:**
- React 18 + TypeScript
- Vite
- Park UI (componentes)
- React Router
- Zustand (state management)
- TanStack Query (data fetching)

**Backend:**
- Hono (API framework)
- Cloudflare Workers
- Firebase Admin SDK

**Database:**
- Firebase Firestore
- Firebase Auth

**Shared:**
- Zod (validación)
- TypeScript

## 📦 Requisitos

- Node.js 20+
- pnpm 9+
- Firebase project configurado

## 🚀 Setup inicial

```bash
# Clonar repositorio
git clone <repo-url>
cd app-mock-api

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp apps/frontend/.env.example apps/frontend/.env
cp apps/backend/.env.example apps/backend/.env

# Editar los archivos .env con tus credenciales de Firebase
```

## 💻 Desarrollo

```bash
# Iniciar todo en paralelo (frontend + backend)
pnpm dev

# O iniciar individualmente
pnpm dev:frontend   # Frontend en http://localhost:5173
pnpm dev:backend    # Backend en http://localhost:8787
```

## 🏭 Build

```bash
# Build de todos los packages
pnpm build

# Build individual
pnpm build:frontend
pnpm build:backend
```

## 🧪 Type checking

```bash
# Verificar tipos en todos los packages
pnpm typecheck
```

## 📚 Documentación

- [Setup Frontend](./apps/frontend/README.md)
- [Setup Backend](./apps/backend/README.md)
- [Schemas compartidos](./packages/shared/README.md)

## 🚢 Deploy

**Frontend:** Cloudflare Pages  
**Backend:** Cloudflare Workers

Ver guías de deploy en cada directorio.

## 📝 Licencia

MIT
