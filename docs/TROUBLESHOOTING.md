# Troubleshooting Guide - KP AI Store

## Database Connection Issues

### ❌ Error: "password authentication failed for user 'techieagents'"

**Symptoms:**
```
error: password authentication failed for user "techieagents"
code: "28P01"
```

**Root Cause:**
The Drizzle ORM instance is not receiving the DATABASE_URL environment variable correctly, causing it to create a connection pool without proper credentials.

**Solution:**
Always create the Drizzle instance with an **explicit Pool instance** using **explicit config object**:

```ts
// ❌ WRONG - Don't do this
import { drizzle } from "drizzle-orm/node-postgres";
export const db = drizzle(process.env.DATABASE_URL || "", { schema });

// ❌ ALSO PROBLEMATIC - Connection string can have parsing issues
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });

// ✅ CORRECT - Always use explicit config
import { config } from "dotenv";
import { resolve } from "path";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Load env vars from explicit paths
config({ path: resolve(process.cwd(), "apps/server/.env") });

// Use explicit connection config (not connection string)
const pool = new Pool({
  user: "techieagents",
  password: "techieagents123",
  host: "localhost",
  port: 5432,
  database: "techieagents_db",
});

export const db = drizzle(pool, { schema });
```

**File to Fix:** `packages/db/src/index.ts`

**Why This Happens:**
- When you pass a string to `drizzle()`, it internally creates a Pool
- That Pool creation happens before environment variables are loaded
- The Pool tries to connect with default/empty credentials
- PostgreSQL rejects the connection

**Prevention:**
1. Always import `"dotenv/config"` at the top of `packages/db/src/index.ts`
2. Always create an explicit `Pool` instance
3. Never pass a connection string directly to `drizzle()`

**Verification:**
After fixing, test the connection:
```bash
# In WSL or Git Bash
docker exec techieagents-postgres psql -U techieagents -d techieagents_db -c "SELECT 1;"

# Should return:
# ?column? 
# ----------
#         1
# (1 row)
```

---

## Better-Auth Configuration Issues

### ❌ Error: "Cannot find package 'drizzle-orm'"

**Symptoms:**
```
error: Cannot find package 'drizzle-orm' from 'packages/api/src/routers/auth.ts'
```

**Solution:**
Add `drizzle-orm` as a dependency to the package that needs it:

```bash
cd packages/api
bun add drizzle-orm
```

**Why This Happens:**
- Workspace packages need explicit dependencies
- `drizzle-orm` might be installed in root but not in the specific package
- Bun's module resolution requires explicit package.json entries

---

## Environment Variable Issues

### ❌ Error: Environment variables not loading

**Symptoms:**
- `process.env.DATABASE_URL` is `undefined`
- Authentication failures
- "Cannot read connectionString of undefined"

**Solution:**
1. **Check .env file exists:**
   ```bash
   # PowerShell
   Test-Path apps/server/.env
   Test-Path packages/db/.env
   ```

2. **Verify .env content:**
   ```bash
   # PowerShell
   Get-Content apps/server/.env | Select-String "DATABASE_URL"
   ```

3. **Copy .env files if missing:**
   ```bash
   # PowerShell
   Copy-Item apps/server/.env.example apps/server/.env
   Copy-Item apps/server/.env packages/db/.env
   ```

4. **Add dotenv import:**
   ```ts
   // Top of packages/db/src/index.ts
   import "dotenv/config";
   ```

**Why This Happens:**
- `.env` files are not in version control (.gitignore)
- Must be created from `.env.example`
- `dotenv/config` must be imported to load variables

---

## Docker Container Issues

### ❌ Error: "Connection refused" or "ECONNREFUSED"

**Symptoms:**
```
error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
1. **Check containers are running:**
   ```bash
   docker ps
   # Should show techieagents-postgres and techieagents-minio
   ```

2. **Start containers if stopped:**
   ```bash
   # In WSL (as per DOCKER_SETUP.md)
   docker start techieagents-postgres techieagents-minio
   ```

3. **Verify ports are correct:**
   - PostgreSQL: 5432
   - MinIO API: 9000
   - MinIO Console: 9001

4. **Check connection string:**
   ```
   DATABASE_URL=postgresql://techieagents:techieagents123@localhost:5432/techieagents_db?sslmode=disable
   ```

---

## Port Already in Use

### ❌ Error: "EADDRINUSE: address already in use :::3000"

**Symptoms:**
```
error: listen EADDRINUSE: address already in use :::3000
syscall: "listen"
```

**Solution:**
1. **Find and kill the process:**
   ```bash
   # PowerShell
   Get-NetTCPConnection -LocalPort 3000 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
   ```

2. **Or change the port:**
   ```bash
   # In apps/server
   PORT=3001 bun run dev
   ```

---

## Circular Dependency Issues

### ❌ Error: "Cannot access 'router' before initialization"

**Symptoms:**
```
ReferenceError: Cannot access 'router' before initialization
```

**Solution:**
Separate tRPC initialization from router definitions:

```ts
// packages/api/src/trpc.ts
import { initTRPC } from "@trpc/server";
export const t = initTRPC.context<Context>().create();
export const router = t.router;
export const publicProcedure = t.procedure;

// packages/api/src/router.ts
import { router } from "./trpc";
import { authRouter } from "./routers/auth";

export const appRouter = router({
  auth: authRouter,
});

// packages/api/src/index.ts
export * from "./trpc";
export { appRouter, type AppRouter } from "./router";
```

**Why This Happens:**
- Importing `authRouter` in the same file that exports `router` creates a circular dependency
- TypeScript/Bun cannot resolve the initialization order

---

## Migration Issues

### ❌ Error: "Table already exists"

**Solution:**
1. **Check existing tables:**
   ```bash
   docker exec techieagents-postgres psql -U techieagents -d techieagents_db -c "\dt"
   ```

2. **If tables exist, skip migration or drop and recreate:**
   ```bash
   # Drop all tables (CAUTION: Deletes all data)
   docker exec techieagents-postgres psql -U techieagents -d techieagents_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
   
   # Then run migration again
   bun run db:generate
   # Apply the SQL file
   ```

---

## Better-Auth Schema Mismatch

### ❌ Error: Better-Auth expects different table names

**Solution:**
Ensure your Drizzle schema matches Better-Auth expectations:

```ts
// packages/db/src/schema/auth.ts
import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  // NOT "users" - Better-Auth expects singular
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});
```

**Why This Matters:**
- Better-Auth expects specific table names by default
- Use `usePlural: true` option if your tables are plural
- Or map manually in Better-Auth config

---

## Quick Checklist for Auth Issues

When authentication fails, check in this order:

1. ✅ Docker containers running
   ```bash
   docker ps | grep techieagents
   ```

2. ✅ .env files exist and have correct values
   ```bash
   Get-Content apps/server/.env
   ```

3. ✅ Database Pool created correctly
   ```ts
   const pool = new Pool({ connectionString: process.env.DATABASE_URL });
   export const db = drizzle(pool, { schema });
   ```

4. ✅ dotenv imported
   ```ts
   import "dotenv/config"; // Top of packages/db/src/index.ts
   ```

5. ✅ Database tables exist
   ```bash
   docker exec techieagents-postgres psql -U techieagents -d techieagents_db -c "\dt"
   ```

6. ✅ Backend server running
   ```bash
   curl http://localhost:3000
   # Should return: OK
   ```

7. ✅ Frontend running
   ```bash
   curl http://localhost:3001
   # Should return: HTML
   ```

---

## Getting Help

If you're still stuck after trying these solutions:

1. **Check the logs:**
   - Backend: Terminal running `bun run dev:server`
   - Frontend: Terminal running `bun run dev:web`
   - Docker: `docker logs techieagents-postgres`

2. **Verify configuration:**
   - `apps/server/.env`
   - `packages/db/.env`
   - `packages/auth/src/index.ts`

3. **Test components individually:**
   - Database connection: Run a direct psql query
   - Auth endpoint: `curl http://localhost:3000/api/auth/session`
   - Frontend: Check browser console

4. **Reference documentation:**
   - Better-Auth: https://better-auth.com
   - Drizzle ORM: https://orm.drizzle.team
   - PostgreSQL: Official Docker docs
   - TanStack Start: https://tanstack.com/start

---

**Last Updated:** November 5, 2025  
**Maintainer:** KP AI Store Team
