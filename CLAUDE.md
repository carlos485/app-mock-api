# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Multi-user API mocking platform with public URLs. Users authenticate via Google OAuth with whitelist, create mock endpoints with configurable responses, and get shareable public URLs for each mock.

## Architecture

### Monorepo Structure (pnpm workspace)

- **apps/frontend**: React + Vite + Park UI (runs on Cloudflare Pages)
- **apps/backend**: Hono API on Cloudflare Workers
- **packages/shared**: Zod schemas, TypeScript types, and constants shared between frontend/backend

### Backend Architecture (Hono + Firebase)

The backend is organized as a Hono app with multiple route groups:

- **Main app** ([apps/backend/src/index.ts:27](apps/backend/src/index.ts#L27)): Global middleware chain (Firebase init, CORS, logger)
- **`/api/*` routes** ([apps/backend/src/index.ts:118](apps/backend/src/index.ts#L118)): API routes (auth applied per-module, not globally yet)
- **`/api/admin/*` routes** ([apps/backend/src/index.ts:139](apps/backend/src/index.ts#L139)): Admin operations requiring `X-Admin-Key` header (whitelist management)
- **`/m/:shortId/*` routes** ([apps/backend/src/index.ts:161](apps/backend/src/index.ts#L161)): Public mock server (no auth, rate-limited by IP)

Middleware stack applies in order:
1. Firebase initialization ([apps/backend/src/index.ts:37](apps/backend/src/index.ts#L37))
2. Dynamic CORS based on `ALLOWED_ORIGINS` ([apps/backend/src/index.ts:59](apps/backend/src/index.ts#L59))
3. Request logger ([apps/backend/src/index.ts:79](apps/backend/src/index.ts#L79))
4. Rate limiting (60/min for mocks, 100/min for API, 20/min for admin)
5. Route-specific auth (JWT per module for `/api/*`, API key for `/api/admin/*`)

### Authentication Flow

1. Frontend uses Firebase Auth (Google OAuth)
2. User gets JWT ID token from Firebase
3. Backend verifies token via Firebase Admin SDK ([apps/backend/src/middleware/auth.ts:41](apps/backend/src/middleware/auth.ts#L41))
4. Backend checks Firestore `users` collection: if user doesn't exist → 403; if `isWhitelisted: false` → 403 ([apps/backend/src/middleware/auth.ts:54](apps/backend/src/middleware/auth.ts#L54))
5. Request proceeds if both checks pass

**Note**: New user registration happens via `POST /api/auth/verify`. This route uses `authMiddleware`, which means the user must already exist **and** be whitelisted to call it. New users should be registered manually in Firestore or via an admin flow before they can authenticate.

**`optionalAuthMiddleware`** ([apps/backend/src/middleware/auth.ts:102](apps/backend/src/middleware/auth.ts#L102)): Validates the token if present but does not block the request if missing. Useful for public routes that benefit from user context.

### Data Model (Firestore)

Three main collections (see [apps/backend/src/utils/firestore.ts:6](apps/backend/src/utils/firestore.ts#L6)):

- **`users`**: `{ uid, email, displayName, isWhitelisted, createdAt, updatedAt }`
- **`endpoints`**: `{ id, userId, method, path, isEnabled, isDeleted, shortId, publicUrl, createdAt, updatedAt, deletedAt? }`
- **`examples`**: `{ id, endpointId, name, matchConditions, response, priority, isDefault, isDeleted, createdAt, updatedAt, deletedAt? }`

Endpoints use soft-delete pattern (`isDeleted` flag + `deletedAt` timestamp).

### Shared Package Pattern

All validation logic lives in `packages/shared` as Zod schemas. TypeScript types are inferred from schemas using `z.infer<>`. This ensures:
- Runtime validation and compile-time types stay in sync
- Same validation rules on frontend/backend
- Single source of truth

Import pattern: `import { EndpointSchema, type Endpoint } from 'shared'`

### Mock Server Matching Logic

When a request hits `/m/:shortId/some/path`:
1. Look up endpoint by `shortId` ([apps/backend/src/utils/firestore.ts:78](apps/backend/src/utils/firestore.ts#L78))
2. Check endpoint is enabled and not deleted
3. Match HTTP method and path (supports path variables like `{userId}`)
4. Query examples for that endpoint, ordered by priority
5. Find first example where `matchConditions` match request (query params, headers, body)
6. If `isDefault: true` example exists, use as fallback
7. Return example's `response.statusCode`, `response.body`, and `response.headers`

### Short ID Generation

Each endpoint gets an 8-character alphanumeric `shortId` for public URLs ([apps/backend/src/utils/firestore.ts:66](apps/backend/src/utils/firestore.ts#L66)). Uses collision detection and retry logic ([apps/backend/src/utils/firestore.ts:94](apps/backend/src/utils/firestore.ts#L94)).

## Development Commands

### Local Development

```bash
# Install dependencies (required after clone)
pnpm install

# Run both frontend and backend concurrently
pnpm dev

# Run individually
pnpm dev:frontend   # http://localhost:5173
pnpm dev:backend    # http://localhost:8787
```

### Building

```bash
# Build all packages
pnpm build

# Build individually
pnpm build:frontend
pnpm build:backend
```

### Type Checking

```bash
# Type check all packages
pnpm typecheck
```

### Environment Setup

Backend requires `.dev.vars` (for local dev) or Wrangler secrets (for production):

```bash
cd apps/backend
cp .dev.vars.example .dev.vars
# Edit with Firebase credentials: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, ADMIN_API_KEY
```

Frontend requires `.env`:

```bash
cd apps/frontend
cp .env.example .env
# Edit with Firebase Web SDK config
```

## Deployment

- **Frontend**: Cloudflare Pages (auto-deploy from git)
- **Backend**: Cloudflare Workers via `wrangler deploy`

Set secrets before deploying backend:

```bash
wrangler secret put ADMIN_API_KEY
wrangler secret put FIREBASE_PROJECT_ID
wrangler secret put FIREBASE_CLIENT_EMAIL
wrangler secret put FIREBASE_PRIVATE_KEY
```

## Key Patterns and Conventions

### Adding New API Endpoints

1. Define Zod schema in `packages/shared/src/schemas/` if new entity
2. Add types in `packages/shared/src/types/`
3. Create route handler in backend (follow existing pattern in `/api` or `/api/admin`)
4. Apply appropriate middleware (auth for private, admin for admin routes)
5. Use Firestore helpers from `utils/firestore.ts` for DB operations

### Firestore Queries

Always filter out soft-deleted items: `.where('isDeleted', '==', false)`

Use helpers from [apps/backend/src/utils/firestore.ts](apps/backend/src/utils/firestore.ts):
- `docToObject()`: Convert Firestore doc to plain object with timestamp conversion
- `queryToArray()`: Convert QuerySnapshot to typed array
- `generateUniqueShortId()`: Generate collision-free short IDs
- `getNextPriority()`: Get next priority number for examples

### Schema Validation

Always parse user input with Zod schemas before using:

```typescript
const result = CreateEndpointSchema.safeParse(data);
if (!result.success) {
  return c.json({ error: result.error }, 400);
}
const validData = result.data;
```

### Path Variables in Endpoints

Endpoints support path variables using `{varName}` syntax (e.g., `/users/{userId}/posts/{postId}`). Schema validates this format ([packages/shared/src/schemas/endpoint.schema.ts:19](packages/shared/src/schemas/endpoint.schema.ts#L19)).

## Firebase Configuration

Backend uses Firebase Admin SDK with service account credentials. Frontend uses Firebase Web SDK with web config.

Both require:
- Firestore enabled
- Authentication with Google provider enabled
- Service account key (backend only)

## Rate Limiting

Implemented per-route with different limits ([apps/backend/src/middleware/rate-limit.ts](apps/backend/src/middleware/rate-limit.ts)):
- Mock server: 60 req/min per IP
- API routes: 100 req/min per authenticated user
- Admin routes: 20 req/min

## Tech Stack Summary

**Frontend**: React 18, TypeScript, Vite, Park UI, React Router, Zustand, TanStack Query, Firebase Auth
**Backend**: Hono, Cloudflare Workers, Firebase Admin SDK, Zod
**Database**: Firestore
**Shared**: Zod schemas, TypeScript types
**Package Manager**: pnpm 9+
**Runtime**: Node.js 20+

## Development Guidelines

### Code Quality Standards

**Clean Code Principles**:
- Self-documenting code over comments - use descriptive variable/function names that explain intent
- Avoid inline comments unless explaining complex business logic or non-obvious workarounds
- Prefer small, focused functions with single responsibility
- Extract magic numbers and strings into named constants
- Use early returns to reduce nesting depth

**Monorepo Best Practices**:
- Never import from apps into packages (maintain dependency hierarchy)
- Shared code goes in `packages/shared` only if used by multiple apps
- Keep app-specific utilities within their respective `apps/*/src/utils/` directories
- Update `package.json` exports when adding new shared modules
- Run `pnpm typecheck` from root to verify cross-package type integrity

**TypeScript Standards**:
- Always prefer type inference over explicit types when TypeScript can determine the type
- Use `type` for object shapes, `interface` only when extending or declaration merging is needed
- Avoid `any` - use `unknown` and type guards instead
- Leverage Zod schema inference for all data models: `type User = z.infer<typeof UserSchema>`
- Enable strict mode and resolve all type errors before committing

**Backend Patterns**:
- Organize routes by domain using the module pattern: `modules/<domain>/<domain>.routes.ts`, `<domain>.service.ts`, `<domain>.repository.ts` (e.g., `modules/auth/`)
- Middleware composition: keep middleware focused and composable
- Always validate request bodies with Zod before processing
- Use transaction batches for multi-document Firestore operations
- Return consistent error response shapes: `{ error: string, details?: any }`

**Frontend Patterns**:
- Colocate components with their feature in `features/` directory
- Use custom hooks for reusable logic, not HOCs
- TanStack Query for all server state (don't duplicate in Zustand)
- Zustand for UI state only (modals, filters, temporary form state)
- Extract API calls to service files, not directly in components

**File Organization**:
- Group by feature/domain, not by technical type
- Use barrel exports (`index.ts`) sparingly - prefer explicit imports for tree-shaking
- Keep utility functions pure and testable
- Separate business logic from framework code (e.g., extract logic from Hono handlers)

### Communication Style in Chat

**Be Descriptive, Not Demonstrative**:
- Do NOT show code snippets in chat unless explicitly requested
- Explain WHAT will be changed and WHY, not HOW (the code shows how)
- Focus on architectural decisions and trade-offs
- Reference file paths and line numbers for context: `[file.ts:42](path/to/file.ts#L42)`
- After making changes, briefly confirm completion without repeating code

**Example Good Response**:
"Updated the endpoint validation to enforce unique paths per user by adding a Firestore query check in [routes/endpoints.ts:45](apps/backend/src/routes/endpoints.ts#L45). This prevents duplicate mock URLs and uses a compound index on userId + path."

**Example Bad Response**:
"Here's the updated code:
```typescript
const existingEndpoint = await db.collection(COLLECTIONS.ENDPOINTS)...
```
This checks if the endpoint exists..."

**Progress Updates**:
- State the task being worked on
- Mention files being modified
- Report completion with brief outcome
- Only show error messages or logs if troubleshooting

### Error Handling

- Use Zod validation errors for 400 responses (client errors)
- Catch Firestore errors and return generic 500 messages (don't leak internal details)
- Log full error stack traces server-side, return sanitized messages to client
- Use HTTP status codes semantically: 400 (bad input), 401 (auth), 403 (forbidden), 404 (not found), 500 (server error)

### Testing Approach

When adding features:
1. Validate schemas work with both valid and invalid data
2. Test authentication middleware with missing/invalid/expired tokens
3. Verify soft-delete items don't appear in queries
4. Check rate limiting triggers correctly
5. Test edge cases (empty arrays, missing optional fields, concurrent requests)
