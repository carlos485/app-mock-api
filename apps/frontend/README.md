# Frontend - API Mocks Platform

Aplicación web para gestionar mocks de APIs.

## Stack

- **React 18** + TypeScript
- **Vite** (build tool)
- **Park UI** (componentes)
- **React Router** (navegación)
- **Zustand** (state management)
- **TanStack Query** (data fetching)
- **Firebase** (autenticación)

## Estructura

```
src/
├── components/
│   ├── ui/          # Wrappers de Park UI
│   ├── layout/      # Header, Sidebar, etc.
│   └── shared/      # Componentes genéricos
├── features/
│   ├── auth/        # Autenticación
│   ├── endpoints/   # CRUD de endpoints
│   └── examples/    # CRUD de ejemplos
├── hooks/           # Hooks compartidos
├── services/        # Services compartidos
├── lib/             # Configuraciones
├── routes/          # Páginas
├── store/           # Zustand stores
└── utils/           # Utilidades
```

## Desarrollo

```bash
# Instalar dependencias (desde el root)
pnpm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Iniciar dev server
pnpm dev:frontend
```

La aplicación estará disponible en http://localhost:5173

## Build

```bash
pnpm build:frontend
```

## Deploy

Deploy en Cloudflare Pages conectando el repositorio.
