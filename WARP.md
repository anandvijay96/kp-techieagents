# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**KP AI Store** (techieagents) is a full-stack AI agent marketplace monorepo enabling Engineers to publish AI agents and Enterprise users to discover and purchase them. Built with TanStack Start, Hono, tRPC, and Better-Auth.

## Common Development Commands

### Development
```bash
# Start all applications (web + server)
bun run dev

# Start specific app
bun run dev:web      # Frontend only (port 3001)
bun run dev:server   # Backend only (port 3000)

# Lint and format with Biome
bun run check        # Auto-fix formatting/linting issues
```

### Testing
```bash
# Run all tests
bun run test

# Run tests with UI
bun run test:ui

# Generate coverage report
bun run test:coverage
```

### Database (Drizzle ORM)
```bash
# Apply schema changes to database
bun run db:push

# Generate migration files from schema changes
bun run db:generate

# Run migrations
bun run db:migrate

# Open Drizzle Studio (database UI)
bun run db:studio
```

### Type Checking & Building
```bash
# Type check all packages
bun run check-types

# Build all packages
bun run build
```

## Architecture Overview

### Monorepo Structure
```
/apps/
  web/              # TanStack Start frontend (React SSR)
                    # Routes: apps/web/app/routes/
                    # Port: 3001
  
  server/           # Hono API server
                    # Entry: apps/server/src/index.ts
                    # Port: 3000

/packages/
  api/              # tRPC routers and procedures
                    # Routers: packages/api/src/routers/
  
  auth/             # Better-Auth configuration
                    # OAuth (Google, GitHub) + MFA/TOTP
  
  db/               # Drizzle ORM schema and migrations
                    # Schema: packages/db/src/schema/
                    # Current: SQLite (dev), PostgreSQL (prod ready)
```

### Key Technologies
- **Framework**: TanStack Start (SSR React with file-based routing)
- **Backend**: Hono (lightweight API server)
- **API**: tRPC (end-to-end type-safe APIs)
- **Auth**: Better-Auth (OAuth + MFA)
- **Database**: Drizzle ORM (SQLite dev, PostgreSQL prod)
- **Build**: Turborepo + Bun
- **Linter**: Biome (NOT ESLint/Prettier)
- **UI**: TailwindCSS + native HTML (ShadCN ready for upgrade)

## Critical Architecture Patterns

### TanStack Router Parent-Child Routes
**CRITICAL**: Parent routes MUST render `<Outlet />` for child routes to display.

```tsx
// Parent: apps/web/app/routes/dashboard.tsx
import { Outlet } from "@tanstack/react-router";

function DashboardLayout() {
  const isChildRoute = window.location.pathname !== "/dashboard";
  
  if (isChildRoute) {
    return <Outlet />; // Required for child routes
  }
  
  return <div>Dashboard content...</div>;
}
```

**Symptom**: Child route loader runs but component never renders (blank page).
**Fix**: Add `<Outlet />` to parent route component.

### TanStack Start tRPC Pattern
TanStack Start uses a different tRPC pattern than Next.js:

```tsx
// ❌ WRONG (Next.js/T3 pattern)
const createAgent = trpc.agents.create.useMutation({ onSuccess: ... });

// ✅ CORRECT (TanStack Start pattern)
import { useMutation } from "@tanstack/react-query";

const createAgent = useMutation({
  mutationFn: async (data) => {
    return await trpc.agents.create.mutate(data);
  },
  onSuccess: () => { ... }
});
```

**Why**: TanStack Start's tRPC client provides procedure proxies, not hooks. Use React Query's `useMutation` and call `.mutate()` on the tRPC client.

### tRPC Router Registration
When adding new routers, **MUST** register in main router file:

```typescript
// packages/api/src/router.ts
export const appRouter = router({
  healthCheck: publicProcedure.query(() => "OK"),
  auth: authRouter,
  agents: agentsRouter,         // ✅ Must register here
  categories: categoriesRouter,  // ✅ Must register here
  analytics: analyticsRouter,    // ✅ Must register here
});
```

**Symptom**: 404 "No procedure found" despite router being defined.
**Debug**: Check that router is imported and registered in `appRouter`.

### Database: Current SQLite, Production PostgreSQL

#### Current (Development - SQLite)
```typescript
// drizzle.config.ts
dialect: "sqlite"
dbCredentials: { url: "file:./local.db" }

// Schema uses sqliteTable
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
```

**Benefits**: No Docker, no auth issues, file-based, fast iteration.

#### Production Migration (PostgreSQL)
When migrating to PostgreSQL:

1. Update schema: `sqliteTable` → `pgTable`
2. Update types:
   - `integer({ mode: "timestamp" })` → `timestamp()`
   - `integer({ mode: "boolean" })` → `boolean()`
   - `text({ mode: "json" })` → `jsonb()`
3. Update connection (use explicit config, NEVER connectionString):
```typescript
import { Pool } from "pg";
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME,
  // NEVER add connectionString - overrides explicit config!
});
```

**See**: `AGENTS.md` section "Database (Drizzle + SQLite)" for full migration guide.

## Code Style & Best Practices

### Biome is Source of Truth
- **Linter**: Biome (configured in `biome.json`)
- **NOT**: ESLint, Prettier, or other formatters
- **IDE warnings**: TypeScript LSP may show false positives; trust `bun run check`
- **Before commit**: Always run `bun run check`

### TypeScript Patterns
```typescript
// Use const assertions
const routes = ["home", "about"] as const;

// Prefer type inference
const user = await db.query.users.findFirst(); // Type inferred

// Use interface for objects, type for unions
interface User { id: string; name: string; }
type Role = "ENGINEER" | "ENTERPRISE";

// No any - use unknown if type is truly unknown
function parse(data: unknown) { ... }
```

### TanStack Router
- **Routes**: File-based in `apps/web/app/routes/`
- **Data fetching**: Use route `loader`, NOT `useEffect`
- **Error handling**: Use `errorComponent` in route config
- **Navigation**: Use `<Link>` or `router.navigate()`

### tRPC Procedures
```typescript
// packages/api/src/routers/feature.ts
import { publicProcedure, protectedProcedure, router } from "../index";
import { z } from "zod";

export const featureRouter = router({
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.items.findFirst({
        where: eq(items.id, input.id)
      });
    }),
  
  create: protectedProcedure
    .input(z.object({ name: z.string().min(2) }))
    .mutation(async ({ ctx, input }) => {
      // ctx.user available (from protectedProcedure)
      const [item] = await ctx.db.insert(items)
        .values({ ...input, userId: ctx.user.id })
        .returning();
      return item;
    }),
});
```

### UI Styling
- **TailwindCSS**: Use utility classes for all styling
- **Mobile-first**: Default styles for mobile, use breakpoints (`sm:`, `md:`, `lg:`) to scale up
- **Conditional classes**: Use `cn()` utility from utils
- **Native HTML**: Use native inputs with Tailwind (ShadCN ready for upgrade)
- **No inline styles** unless dynamic values required

### Large Forms Pattern
For 40+ field forms, use tabs:

```tsx
<Tabs defaultValue="basic">
  <TabsList className="grid grid-cols-4">
    <TabsTrigger value="basic">Basic Info</TabsTrigger>
    <TabsTrigger value="pricing">Pricing & Technical</TabsTrigger>
    <TabsTrigger value="media">Media & Features</TabsTrigger>
    <TabsTrigger value="support">Support & SEO</TabsTrigger>
  </TabsList>
  <TabsContent value="basic">...</TabsContent>
  {/* ... */}
</Tabs>
```

**Benefits**: Reduces cognitive load, shows progress, mobile-friendly.

### Generic Array Handlers for Forms
Instead of separate handlers per field, create generic ones:

```tsx
const handleAddArrayItem = (
  fieldName: keyof FormType,
  value: string,
  setter: (v: string) => void,
  maxItems?: number
) => {
  if (!value.trim()) return;
  const currentArray = form.state.values[fieldName] as string[];
  if (currentArray.includes(value.trim())) {
    toast.error("Item already exists");
    return;
  }
  if (maxItems && currentArray.length >= maxItems) {
    toast.error(`Maximum ${maxItems} items allowed`);
    return;
  }
  form.setFieldValue(fieldName, [...currentArray, value.trim()]);
  setter("");
};

// Usage
<Button onClick={() => handleAddArrayItem("tags", tagInput, setTagInput, 10)}>
  Add Tag
</Button>
```

## Testing

### Framework
- **Test runner**: Vitest (configured in `vitest.config.ts`)
- **Pattern**: `**/*.{test,spec}.{ts,tsx}`
- **Location**: Co-locate tests with source files or in `tests/` directory

### Running Tests
```bash
bun run test              # Run all tests
bun run test:ui           # Interactive UI
bun run test:coverage     # Generate coverage report
```

### Test Structure
```typescript
describe("Feature", () => {
  describe("function name", () => {
    it("should do expected behavior when condition", () => {
      // Arrange
      const input = { ... };
      
      // Act
      const result = functionUnderTest(input);
      
      // Assert
      expect(result).toBe(expected);
    });
  });
});
```

## Authentication & Authorization

### Better-Auth Setup
- **Config**: `packages/auth/src/index.ts`
- **Providers**: Google, GitHub OAuth
- **MFA**: TOTP-based (two-step verification)
- **Roles**: `ENGINEER`, `ENTERPRISE`

### Protected Routes Pattern
```typescript
// In route loader
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context }) => {
    const session = await context.auth.getSession();
    if (!session) {
      throw redirect({ to: '/login' });
    }
    return { user: session.user };
  }
});
```

### Two-Step MFA Flow
```typescript
// Step 1: Validate credentials
const response = await users.login({ email, password });

if (response.mfaRequired) {
  // Show TOTP input (NO session created yet)
  setStep('mfa');
  setUserId(response.userId);
} else {
  // No MFA, redirect immediately
  window.location.href = '/dashboard';
}

// Step 2: Verify TOTP
await users.verifyMfa({ userId, totpToken });
// NOW create session and redirect
```

## Database Patterns

### Schema Location
- **Single source of truth**: `packages/db/src/schema/`
- **Index file**: `packages/db/src/schema/index.ts`

### Schema Definition (SQLite)
```typescript
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role", { enum: ["ENGINEER", "ENTERPRISE"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
```

### Relations
```typescript
import { relations } from "drizzle-orm";

export const usersRelations = relations(users, ({ many }) => ({
  agents: many(agents),
}));

export const agentsRelations = relations(agents, ({ one }) => ({
  user: one(users, {
    fields: [agents.userId],
    references: [users.id],
  }),
}));
```

### Querying with Relations
```typescript
// Include relations in query
const user = await db.query.users.findFirst({
  where: eq(users.id, userId),
  with: {
    agents: true, // Include related agents
  },
});
```

## Common Pitfalls & Solutions

### Issue: Route Not Rendering
**Symptom**: Loader runs but component doesn't execute.
**Cause**: Parent route missing `<Outlet />`.
**Fix**: Add `<Outlet />` to parent route component.

### Issue: tRPC "No procedure found"
**Symptom**: 404 error when calling tRPC procedure.
**Cause**: Router not registered in main `appRouter`.
**Fix**: Import and register router in `packages/api/src/router.ts`.

### Issue: PostgreSQL Authentication Failure
**Symptom**: Connection fails despite correct credentials.
**Cause**: Using `connectionString` which overrides explicit config.
**Fix**: Use explicit config object (user, password, host, port, database), NEVER connectionString.

### Issue: TypeScript IDE Errors
**Symptom**: IDE shows TypeScript errors but code works.
**Cause**: TypeScript LSP false positives.
**Fix**: Trust Biome linter (`bun run check`), ignore IDE warnings if Biome passes.

## Environment Variables

### Development Setup
1. Copy `.env.example` to `.env` (if exists)
2. Update `apps/server/.env` with database credentials (for production)
3. For development: SQLite uses `file:./local.db` (no env vars needed)

### Required Variables (Production)
```bash
# PostgreSQL (Production)
DB_USER=your_user
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=techieagents

# Better-Auth
BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:3000

# OAuth Providers
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

## Project-Specific Context

### Epic 1 Completed (7/7 stories)
- Complete authentication system with MFA
- Role-based dashboards (Engineer + Enterprise)
- User profile management
- Database schema foundation

### Current Focus
- Agent marketplace features (Epic 2)
- Engineer agent publishing
- Enterprise discovery and purchasing

### Key Files
- **Main Router**: `packages/api/src/router.ts`
- **Route Tree**: `apps/web/app/routeTree.gen.ts` (auto-generated)
- **Auth Config**: `packages/auth/src/index.ts`
- **Database Index**: `packages/db/src/index.ts`
- **Server Entry**: `apps/server/src/index.ts`
- **Web Entry**: `apps/web/app/router.tsx`

### Documentation
- **Comprehensive Rules**: `AGENTS.md` (49KB of detailed guidelines)
- **Database Guide**: `AGENTS.md` sections on SQLite → PostgreSQL migration
- **Debugging Patterns**: `AGENTS.md` sections on common issues and solutions

## Notes

- This is a Turborepo monorepo using Bun package manager
- Use `workspace:*` protocol for internal package dependencies
- File-based routing generates `routeTree.gen.ts` automatically (do not edit)
- Biome is the only linter/formatter (not ESLint/Prettier)
- SQLite for development, PostgreSQL-ready for production
- Better-Auth handles all authentication (don't implement custom auth)
- TanStack Start is NOT Next.js (different patterns for data fetching and tRPC)
