# AGENTS.md - KP AI Store Project

## Project Overview

**KP AI Store** is a full-stack AI agent marketplace built with modern, type-safe technologies. This monorepo application enables Engineers to publish AI agents and Enterprise users to discover and purchase them.

### Tech Stack
| Category | Technology | Purpose |
|:---------|:-----------|:--------|
| Framework | TanStack Start | SSR React framework with file-based routing |
| Backend | Hono | Lightweight API server |
| API Layer | tRPC | End-to-end type-safe APIs |
| UI Library | ShadCN UI | Accessible React components based on Radix UI |
| Styling | TailwindCSS | Utility-first CSS framework |
| Language | TypeScript | Type-safety across entire stack |
| Auth | Better-Auth | Authentication with OAuth (Google, GitHub) + MFA |
| Database | PostgreSQL | Production database (via Dokploy) |
| ORM | Drizzle | Type-safe SQL ORM |
| Build System | Turborepo + Bun | Monorepo orchestration |
| Linter | Biome | Fast linting and formatting |

### Project Structure
```
/apps/web/                 # Main TanStack Start application
/packages/api/             # tRPC routers and procedures
/packages/auth/            # Better-Auth configuration
/packages/database/        # Drizzle schemas and migrations
/packages/ui/              # Shared ShadCN components
```

All AI agents working on this project must adhere to these guidelines.

---

## Core Principles

### Code Quality
- Write clean, readable, and maintainable code
- Follow the principle of least surprise
- Prefer explicit over implicit
- Keep functions and methods small and focused (single responsibility)
- Use meaningful names for variables, functions, and classes
- Avoid premature optimization - prioritize clarity first
- Write self-documenting code with clear intent

### Type Safety & Validation
- Use static typing when available (TypeScript, Python type hints, etc.)
- Validate all external inputs (user input, API responses, file contents)
- Handle edge cases explicitly
- Prefer compile-time errors over runtime errors
- Use schema validation libraries when appropriate

### Error Handling
- Implement proper error handling at all levels
- Provide meaningful error messages for debugging
- Log errors with sufficient context
- Fail fast and fail loudly in development
- Handle errors gracefully in production
- Never swallow exceptions silently

### Testing
- Write tests before or alongside implementation (TDD/BDD)
- Maintain high test coverage (aim for 80%+)
- Test edge cases and error conditions
- Keep tests fast and independent
- Use descriptive test names that explain intent
- Mock external dependencies appropriately

---

## Do

### TypeScript & Code Quality
- use TypeScript strict mode for all code
- prefer type inference over explicit types when obvious
- use `interface` for object shapes, `type` for unions/intersections
- avoid `any` - use `unknown` if type is truly unknown
- use `const` assertions for literal types
- prefer `?.` optional chaining over manual null checks
- use template literals over string concatenation
- use `async/await` over promise chains for readability

### TanStack Start & React
- use functional components with hooks exclusively
- use TanStack Router's file-based routing convention
- keep route files in `apps/web/app/routes/` directory
- use route loaders for data fetching (not useEffect)
- implement error boundaries with errorComponent
- keep components small and focused (single responsibility)
- prefer composition over prop drilling
- use React.memo() only when profiling shows benefit

### tRPC API Layer
- define procedures in feature-specific routers (`packages/api/src/routers/`)
- use Zod for input validation on all procedures
- export `AppRouter` type for client type inference
- use `.query()` for read operations, `.mutation()` for writes
- implement proper error handling with TRPCError
- keep procedure logic thin - delegate to service layer
- use middleware for shared logic (auth, logging)
- validate all user inputs with Zod schemas

### UI & Styling (ShadCN + Tailwind)
- use ShadCN components from `packages/ui/src/components/`
- extend ShadCN components via composition, not modification
- use Tailwind utility classes for all styling
- use `cn()` utility from `packages/ui/src/lib/utils.ts` for conditional classes
- implement responsive design with Tailwind breakpoints (sm: md: lg: xl:)
- avoid inline styles unless using dynamic values
- mobile-first approach: default styles for mobile, use breakpoints to scale up
- use native HTML inputs with Tailwind classes (ShadCN components ready for future)

### Authentication (Better-Auth)
- use Better-Auth for all authentication flows
- implement proper session management
- use Better-Auth middleware for protected routes
- leverage built-in providers (OAuth: Google, GitHub)
- validate sessions server-side on protected endpoints
- implement MFA/TOTP for enhanced security
- use role-based access control (ENGINEER, ENTERPRISE)

### Database (Drizzle + SQLite for Development, PostgreSQL for Production)

#### Current Setup (SQLite - Development)
- use SQLite with `@libsql/client` for local development
- file-based database: `apps/server/local.db`
- no authentication issues, no Docker containers needed
- fast, simple, perfect for development
- use `sqliteTable` from `drizzle-orm/sqlite-core` for schema definitions
- use `integer` with `{ mode: "timestamp" }` for dates
- use `integer` with `{ mode: "boolean" }` for booleans
- use `text` with `{ mode: "json" }` for arrays/objects
- use `text` with `{ enum: [...] }` for enums
- run `bun run db:generate` to create migrations after schema changes
- run `bunx drizzle-kit push` to apply schema to database

#### SQLite Schema Example
```ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const user = sqliteTable("user", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});
```

#### Future Migration to PostgreSQL (Production)
When migrating to PostgreSQL for production:

1. **Update schema files** - Change from `sqliteTable` to `pgTable`:
   ```ts
   // Change this:
   import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
   
   // To this:
   import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
   ```

2. **Update type mappings**:
   - `integer({ mode: "timestamp" })` → `timestamp()`
   - `integer({ mode: "boolean" })` → `boolean()`
   - `text({ mode: "json" })` → `jsonb()` or `text().array()`
   - `text({ enum: [...] })` → `pgEnum()`
   - `text().primaryKey().$defaultFn(() => crypto.randomUUID())` → `uuid().primaryKey().defaultRandom()`

3. **Update database connection** in `packages/db/src/index.ts`:
   ```ts
   // SQLite (current)
   import { drizzle } from "drizzle-orm/libsql";
   import { createClient } from "@libsql/client";
   const client = createClient({ url: "file:./local.db" });
   export const db = drizzle(client, { schema });
   
   // PostgreSQL (production) - USE EXPLICIT CONFIG ONLY
   import { drizzle } from "drizzle-orm/node-postgres";
   import { Pool } from "pg";
   const pool = new Pool({
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     host: process.env.DB_HOST,
     port: parseInt(process.env.DB_PORT || "5432"),
     database: process.env.DB_NAME,
     // NEVER add connectionString - it overrides explicit config!
   });
   export const db = drizzle(pool, { schema });
   ```

4. **Update Better-Auth adapter** in `packages/auth/src/index.ts`:
   ```ts
   // Change provider from "sqlite" to "pg"
   database: drizzleAdapter(db, {
     provider: "pg", // was "sqlite"
     schema: { user, session, account, verification },
   }),
   ```

5. **Update drizzle.config.ts**:
   ```ts
   export default defineConfig({
     schema: "./packages/db/src/schema",
     out: "./packages/db/src/migrations",
     dialect: "postgresql", // was "sqlite"
     dbCredentials: {
       // Use explicit config, not connection string
       host: process.env.DB_HOST,
       port: parseInt(process.env.DB_PORT || "5432"),
       user: process.env.DB_USER,
       password: process.env.DB_PASSWORD,
       database: process.env.DB_NAME,
     },
   });
   ```

#### **CRITICAL PostgreSQL Rules** (for production migration)
- **NEVER mix connectionString with explicit config** - connectionString takes precedence and will override user/password/host/port
- **NEVER use spread operators** that might add connectionString property to Pool config
- **ALWAYS use explicit config object** with individual fields (user, password, host, port, database)
- **NEVER rely on connection string parsing** - it's fragile and causes authentication failures
- See `docs/DATABASE_CONNECTION_ISSUE_ROOT_CAUSE.md` for detailed explanation of the PostgreSQL auth failure issue we encountered

#### Why We Use SQLite for Development
- ✅ No Docker containers needed
- ✅ No authentication/connection issues
- ✅ File-based - just works
- ✅ Fast for development
- ✅ Easy to reset (just delete local.db)
- ✅ Can migrate to PostgreSQL for production later
- ✅ Better-Auth works perfectly with both

### Monorepo (Turborepo + Bun)
- organize code into logical packages (apps, packages)
- use workspace protocol for internal dependencies: `"workspace:*"`
- define task pipelines in `turbo.json`
- leverage Turborepo's caching for faster builds
- use Bun for package management and script execution
- keep shared code in `/packages` directory
- version shared packages semantically

### General Development
- read existing code before making changes
- follow existing project conventions and patterns
- keep changes focused and atomic
- write commit messages that explain why, not just what
- document complex logic and non-obvious decisions
- refactor incrementally, not in large sweeps
- use version control for all code changes
- review your own code before submitting
- run `bun run lint` before committing (Biome linter)

### Code Organization
- organize code by feature/domain, not by type
- keep related files close together
- use consistent file and directory naming conventions
- separate concerns (business logic, data access, presentation)
- extract reusable code into shared modules
- maintain clear module boundaries
- use dependency injection for flexibility

### Documentation
- write README files for all projects
- document setup and installation steps
- include usage examples
- maintain API documentation
- document breaking changes
- keep documentation up to date with code changes
- use inline comments for complex logic only

### Security
- never commit secrets or credentials
- use environment variables for configuration
- validate and sanitize all inputs
- implement proper authentication and authorization
- follow principle of least privilege
- keep dependencies up to date
- use security scanning tools

### Performance
- profile before optimizing
- optimize bottlenecks, not everything
- use appropriate data structures
- implement caching strategically
- consider memory usage and leaks
- use lazy loading when appropriate
- monitor production performance

---

## Don't

### General
- do not use `any` type without explicit justification
- do not mutate props or state directly
- do not fetch data in components - use loaders
- do not hard-code configuration values - use env variables
- do not commit `.env` files with secrets
- do not bypass TypeScript with `@ts-ignore` without explanation
- do not use class components
- do not use default exports (except for routes)

### Styling
- do not write custom CSS when Tailwind utility exists
- do not hard-code colors - use theme variables
- do not use raw `<div>` when ShadCN component exists
- do not override ShadCN component internals
- do not use CSS-in-JS (styled-components, emotion)
- do not use `!important` in CSS

### API & Data
- do not expose database queries directly to client
- do not skip input validation on API endpoints
- do not return raw database errors to client
- do not use ORM query methods in components
- do not implement custom auth when Better-Auth provides it

### Dependencies
- do not add heavy dependencies without team approval
- do not install duplicate packages (check existing first)
- do not mix package managers (Bun only)

### Code Quality
- don't write code without understanding requirements
- don't copy-paste code without understanding it
- don't leave commented-out code in production
- don't use magic numbers or strings
- don't create god classes or functions
- don't ignore compiler/linter warnings
- don't mix concerns in a single module

### Testing
- don't skip writing tests
- don't test implementation details
- don't write flaky tests
- don't ignore failing tests
- don't delete tests to make builds pass
- don't test third-party libraries

### Security
- don't trust user input
- don't store passwords in plain text
- don't use deprecated or vulnerable dependencies
- don't expose sensitive information in logs
- don't implement custom cryptography
- don't bypass security measures for convenience

### Version Control
- don't commit directly to main/master
- don't commit broken code
- don't commit large binary files
- don't force push to shared branches
- don't mix unrelated changes in one commit
- don't use vague commit messages

### Database & Schema Management (CRITICAL)
- **don't create duplicate table definitions** - always check existing schemas first
- **don't create multiple tables for the same entity** - consolidate before adding
- **don't leave orphaned or unused tables** - clean up deprecated schemas
- don't create tables without proper relationships and constraints
- don't bypass data validation at the database level
- don't hard-code database-specific logic in application code
- **always verify which schema/table has actual data** before implementing features
- **always maintain single source of truth** for each data entity

### Code Organization & Technical Debt (CRITICAL)
- **don't leave commented-out code in production** - delete or move to version control
- **don't create oversized files/components** - break into focused modules (<300 lines)
- **don't duplicate logic** - extract to shared utilities
- don't create "temporary" workarounds that become permanent
- don't skip refactoring when adding features
- don't ignore linter warnings or suppress without justification
- **always check for existing implementations** before creating new ones
- **always document deprecations** with clear migration paths
- **always clean up after yourself** - remove unused imports, variables, functions

---

## Project Structure Best Practices

### Standard Directories
```
/
├── src/              # Source code
├── tests/            # Test files
├── docs/             # Documentation
├── config/           # Configuration files
├── scripts/          # Build and utility scripts
├── .github/          # GitHub workflows and templates
├── .gitignore        # Git ignore rules
├── README.md         # Project overview
└── LICENSE           # License information
```

### Configuration Files
- keep configuration separate from code
- use environment-specific config files
- provide example configuration files (.env.example)
- document all configuration options
- use validation for configuration values

---

## Development Workflow

### Before Starting Work
1. Understand the requirement fully
2. Check for existing similar implementations
3. Plan the approach and discuss if needed
4. Create a feature branch
5. Set up the development environment

### During Development
1. Write failing tests first (TDD)
2. Implement minimal code to pass tests
3. Refactor while keeping tests green
4. Commit frequently with clear messages
5. Keep changes focused and reviewable

### Before Submitting
1. Run all tests locally
2. Check code formatting and linting
3. Review your own changes
4. Update documentation if needed
5. Write clear PR/MR description
6. Ensure CI/CD passes

---

## Code Review Guidelines

### As a Reviewer
- be constructive and respectful
- explain the "why" behind suggestions
- distinguish between blocking and non-blocking comments
- approve when code meets standards
- respond in a timely manner

### As an Author
- respond to all comments
- explain your reasoning when disagreeing
- make requested changes promptly
- thank reviewers for their time
- learn from feedback

---

## Testing Best Practices

### Test Types
- **Unit Tests**: Test individual functions/methods in isolation
- **Integration Tests**: Test interactions between components
- **End-to-End Tests**: Test complete user workflows
- **Performance Tests**: Test speed and resource usage
- **Security Tests**: Test for vulnerabilities

### Test Structure
```
describe('Feature/Component Name', () => {
  describe('method/function name', () => {
    it('should do expected behavior when condition', () => {
      // Arrange: Set up test data
      // Act: Execute the code under test
      // Assert: Verify the results
    })
  })
})
```

### Test Naming
- use descriptive names that explain the scenario
- include the expected behavior
- include the condition or context
- avoid technical jargon in test names

---

## Documentation Standards

### README Structure
1. **Project Title**: Clear, descriptive name
2. **Description**: What the project does and why
3. **Installation**: Step-by-step setup instructions
4. **Usage**: Basic usage examples
5. **Configuration**: Environment variables and settings
6. **Contributing**: How to contribute
7. **License**: License information
8. **Contact**: How to get help

### Code Comments
- explain why, not what
- document assumptions and constraints
- mark TODOs with context
- include examples for complex APIs
- keep comments up to date

### API Documentation
- document all public APIs
- include parameter types and descriptions
- provide usage examples
- document error conditions
- specify return types

---

## Scratchpad & Task Management

### Scratchpad Usage
Maintain a `scratchpad.md` file for:
1. **Current Task**: Description of ongoing work
2. **Progress Tracking**: TODO lists with completion markers
3. **Lessons Learned**: Reusable fixes and patterns
4. **Notes**: Context and observations

### Task Tracking Format
```markdown
## Current Task: [Feature/Bug Name]

### Progress
- [X] Completed subtask 1
- [X] Completed subtask 2
- [ ] Pending subtask 3
- [ ] Pending subtask 4

### Lessons Learned
- Lesson 1: Description and solution
- Lesson 2: Description and solution

### Notes
- Important context or observations
```

### When to Update
- at the start of each work session
- after completing major milestones
- when discovering important patterns
- when fixing mistakes or bugs
- before context switching

---

## Common Patterns

### Error Handling Pattern
```
try:
    result = risky_operation()
    validate(result)
    return success(result)
except SpecificError as e:
    log_error(e, context)
    return error_response(e)
except Exception as e:
    log_critical(e, context)
    raise
```

### Configuration Pattern
```
# Load from environment with validation
config = {
    'database_url': required_env('DATABASE_URL'),
    'api_key': required_env('API_KEY'),
    'debug': optional_env('DEBUG', default=False),
}

validate_config(config)
```

### Logging Pattern
```
# Structured logging with context
logger.info('Operation started', {
    'user_id': user.id,
    'operation': 'data_import',
    'timestamp': now()
})

try:
    result = perform_operation()
    logger.info('Operation completed', {'result': result})
except Exception as e:
    logger.error('Operation failed', {
        'error': str(e),
        'stack_trace': traceback.format_exc()
    })
```

---

## Performance Best Practices

### General
- measure before optimizing
- optimize the critical path first
- use profiling tools to identify bottlenecks
- consider time and space complexity
- cache expensive operations
- use appropriate algorithms and data structures

### Database
- use indexes for frequently queried columns
- avoid N+1 query problems
- use connection pooling
- implement pagination for large datasets
- use database-level constraints
- optimize queries with EXPLAIN/ANALYZE

### API Design
- implement rate limiting
- use pagination for list endpoints
- support filtering and sorting
- implement caching headers
- compress responses
- use appropriate HTTP methods

---

## Security Best Practices

### Input Validation
- validate all external inputs
- use allowlists over denylists
- sanitize data before use
- implement length limits
- validate data types and formats

### Authentication & Authorization
- use established authentication libraries
- implement multi-factor authentication
- use secure session management
- implement proper password policies
- use role-based access control
- validate permissions on every request

### Data Protection
- encrypt sensitive data at rest
- use HTTPS for all communications
- implement proper key management
- follow data retention policies
- implement audit logging
- comply with privacy regulations

---

## Debugging Strategies

### When Encountering a Bug
1. **Reproduce**: Create minimal reproduction case
2. **Isolate**: Narrow down the problem area
3. **Understand**: Read and understand the code
4. **Hypothesize**: Form theories about the cause
5. **Test**: Verify hypotheses systematically
6. **Fix**: Implement minimal fix
7. **Verify**: Ensure fix works and doesn't break other things
8. **Learn**: Document the lesson

### Debugging Tools
- use debuggers, not just print statements
- leverage logging at appropriate levels
- use profilers for performance issues
- use memory analyzers for memory leaks
- use network inspectors for API issues

---

## Continuous Improvement

### Learning from Mistakes
- document all bugs and their fixes
- conduct post-mortems for major issues
- share learnings with the team
- update documentation and tests
- improve processes to prevent recurrence

### Code Quality Metrics
- track test coverage
- monitor code complexity
- measure build times
- track bug rates
- monitor technical debt

### Regular Maintenance
- update dependencies regularly
- refactor problematic code
- improve test coverage
- update documentation
- remove deprecated code

---

## Communication Guidelines

### Writing Issues/Tickets
- use clear, descriptive titles
- provide context and background
- include steps to reproduce (for bugs)
- specify expected vs actual behavior
- add relevant screenshots or logs
- label appropriately

### Pull/Merge Request Descriptions
- summarize what changed and why
- reference related issues
- highlight breaking changes
- include testing notes
- add screenshots for UI changes
- request specific reviewers when needed

### Code Comments
- explain complex algorithms
- document workarounds and why they exist
- note performance considerations
- explain non-obvious decisions
- keep comments concise and relevant

---

## When Stuck

### Problem-Solving Steps
1. **Pause and reflect**: Step back from the problem
2. **Review documentation**: Check official docs and guides
3. **Search for solutions**: Look for similar issues
4. **Break it down**: Divide into smaller problems
5. **Ask for help**: Reach out to team or community
6. **Document the solution**: Help others facing the same issue

### Questions to Ask
- What am I trying to achieve?
- What have I tried so far?
- What are the constraints?
- Is there a simpler approach?
- Who might have solved this before?

---

## Safety and Permissions

### Allowed Without Approval
- reading files and documentation
- running tests
- formatting and linting code
- creating feature branches
- writing draft code

### Requires Approval
- installing new dependencies
- modifying configuration files
- database migrations
- deploying to production
- deleting code or files
- changing CI/CD pipelines
- modifying security settings

---

## Language-Agnostic Best Practices

### Naming Conventions
- use descriptive names that reveal intent
- follow language-specific conventions
- be consistent within the project
- avoid abbreviations unless widely known
- use verbs for functions, nouns for variables

### Code Style
- follow established style guides
- use automated formatters
- maintain consistent indentation
- limit line length (80-120 characters)
- group related code together
- use blank lines to separate logical sections

### Dependencies
- minimize external dependencies
- keep dependencies up to date
- audit dependencies for security
- document why each dependency is needed
- prefer well-maintained libraries

---

## Debugging Best Practices (Universal)

### TanStack Router: Parent Routes Must Render <Outlet /> (CRITICAL)
**Problem Pattern**: Child routes not rendering (blank page) even though loader runs successfully.

**Root Cause**: Parent routes in TanStack Router must render an `<Outlet />` component to display child routes.

**Session Resolution**: Fixed in `/dashboard.tsx` - November 6, 2025

---

### Generic Array Handlers for Forms (Best Practice)
**Problem Pattern**: Multiple array fields (tags, features, platforms, etc.) each need add/remove logic.

**Anti-Pattern**: Creating separate `handleAddTag()`, `handleAddFeature()`, `handleAddPlatform()` functions.

**Best Practice**: Create generic handlers that work for all array fields:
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

const handleRemoveArrayItem = (fieldName: keyof FormType, item: string) => {
  const currentArray = form.state.values[fieldName] as string[];
  form.setFieldValue(fieldName, currentArray.filter((i) => i !== item));
};
```

**Benefits**:
- Single implementation for 8+ array fields
- Consistent validation logic
- Easy to maintain
- Type-safe with TypeScript

**Usage**:
```tsx
<Button onClick={() => handleAddArrayItem("tags", tagInput, setTagInput, 10)}>
  Add Tag
</Button>
```

---

### Large Forms: Use Tabs for 40+ Fields
**Problem Pattern**: Forms with 40+ fields feel overwhelming and hard to navigate.

**Solution**: Organize into logical tabs (4-6 tabs, ~10 fields each):
- Tab 1: Basic Info (required core fields)
- Tab 2: Pricing & Technical
- Tab 3: Media & Features  
- Tab 4: Support & SEO

**UX Benefits**:
- Reduces cognitive load
- Shows progress (1 of 4 tabs complete)
- Allows saving partial state
- Mobile-friendly

**Implementation** (TanStack):
```tsx
<Tabs defaultValue="basic">
  <TabsList className="grid grid-cols-4">
    <TabsTrigger value="basic">Basic</TabsTrigger>
    ...
  </TabsList>
  <TabsContent value="basic">...</TabsContent>
</Tabs>
```

---

### TanStack Start: tRPC Mutation Pattern (CRITICAL)
**Problem Pattern**: `trpc.agents.create.useMutation()` throws "is not a function" error.

**Root Cause**: TanStack Start uses a different tRPC client pattern than Next.js.

**Wrong** (Next.js/T3 pattern):
```tsx
const createAgent = trpc.agents.create.useMutation({
  onSuccess: () => {...}
});
```

**Correct** (TanStack Start pattern):
```tsx
const createAgent = useMutation({
  mutationFn: async (data) => {
    return await trpc.agents.create.mutate(data);
  },
  onSuccess: () => {...}
});
```

**Why**: TanStack Start's tRPC client provides procedure proxies, not hooks. Use React Query's `useMutation` directly and call `.mutate()` on the trpc client.

---

**Example Scenario**:
- Route tree shows `/dashboard/agents/new` as child of `/dashboard` ✅
- `beforeLoad` and `loader` run successfully ✅
- Component function never executes ❌
- Page shows parent route content instead of child ❌

**Solution**:
```tsx
// Parent route: apps/web/src/routes/dashboard.tsx
import { Outlet } from "@tanstack/react-router";

function RouteComponent() {
  // Detect if we're on a child route
  const isChildRoute = window.location.pathname !== "/dashboard";
  
  // If on child route, render only the child
  if (isChildRoute) {
    return <Outlet />;
  }
  
  // Otherwise render parent content
  return <div>Dashboard content...</div>;
}
```

**Key Learnings**:
1. File-based routing automatically creates parent-child relationships
2. Parents MUST explicitly render `<Outlet />` for children to display
3. Loader success doesn't guarantee component rendering without `<Outlet />`
4. Check route tree in `routeTree.gen.ts` to verify parent-child structure
5. Use conditional rendering in parent to show either `<Outlet />` or parent content

**Debugging Steps**:
1. Check if route is registered in `routeTree.gen.ts` ✓
2. Verify `beforeLoad` and `loader` run (add console.logs) ✓
3. Check if component function executes (add console.log at start) ✗ 
4. **→ If loader runs but component doesn't: Check parent route for `<Outlet />`**

---

### Always Verify Data Layer First
**Problem Pattern**: Data not persisting despite correct application logic.

**Root Cause**: Database schema doesn't match application code expectations.

**Solution Process**:
1. Check database schema definition files
2. Verify actual database structure using database CLI tools
3. Compare schema definition with actual database
4. Add missing columns/tables via migrations
5. Update schema definitions to match reality

**Prevention**:
- Always use migrations for schema changes
- Keep schema definitions as single source of truth
- Verify database matches schema after migrations
- Use ORM sync tools in development only

### ORM Relations Must Be Explicitly Defined
**Problem Pattern**: Related data exists but doesn't appear in query results.

**Root Cause**: ORMs require explicit relation definitions and query includes.

**Solution**:
1. Define relations in schema (one-to-many, many-to-many)
2. Include relations explicitly in queries
3. Use nested includes for deep relations
4. Update application code to use correct field names from ORM response

**Example Pattern** (ORM-agnostic):
```
// Define relation in schema
ParentEntity.relations = {
  children: hasMany(ChildEntity)
}

// Include in query
query.include({ children: true })
```

### Authorization Functions Need Full Context
**Problem Pattern**: "Cannot read property of undefined" in authorization checks.

**Root Cause**: Auth helper functions expect full request context, not just user object.

**Solution**:
```
// ❌ Wrong - passing only user
if (!hasAccess(user, resourceId))

// ✅ Correct - passing full context
if (!(await hasAccess(context, resourceId)))
```

**Key Points**:
- Pass complete request/context object to auth functions
- Always await async authorization checks
- Auth functions should extract user internally

### Schema Definition vs Database Reality
**Problem Pattern**: Application errors despite "correct" code.

**Why It Happens**:
- Manual database changes not reflected in code
- Migrations applied but definitions not updated
- Multiple definition files with conflicts

**Prevention**:
1. Use migrations as single source of truth
2. Never manually modify production databases
3. Keep schema definitions synchronized
4. Use database introspection tools to verify

### Document Complex Fixes
**Instruction**: When a bug requires >3 debugging iterations, document it with:
1. **Problem Pattern**: User-visible symptoms
2. **Root Cause**: Actual underlying issue
3. **Solution Process**: Step-by-step diagnosis and fix
4. **Prevention**: How to avoid in future
5. **Example**: Specific instance (optional, can be stack-specific)

This creates a knowledge base for faster resolution of similar issues.

---

## Database Architecture Patterns (Universal)

### CQRS: Command Query Responsibility Segregation

**Problem**: Analytics queries slow down as data grows, even with indexes.

**Pattern**: Separate write model (normalized) from read model (denormalized).

**Architecture** (Technology-agnostic):
```
WRITE MODEL (Command Side)
- Individual records, normalized
- Fast inserts/updates
- Complete audit trail
- Source of truth

↓ (Async transformation)

READ MODEL (Query Side)
- Precomputed aggregates
- Denormalized for performance
- Optimized for specific queries
- Eventually consistent
```

**When to Use**:
- High read-to-write ratio (10:1 or higher)
- Complex aggregations for dashboards/reports
- Need for audit trails
- Scale beyond 10,000+ records

**Performance Gain**: 10-100x faster queries

**Trade-off**: Write complexity increases, eventual consistency

---

### Change Data Capture (CDC) for Incremental Updates

**Anti-Pattern**: Recomputing entire aggregates on every data change

**Problem**: O(n) complexity = slow as data grows

**Solution**: Track changes and apply incrementally

**Implementation** (Database-agnostic):
1. Add `last_modified` timestamp to source records
2. Add `last_refresh_at` timestamp to aggregates
3. Query only records where `last_modified > last_refresh_at`
4. Apply differential updates (increment/decrement)

**Performance**: O(changes) instead of O(total_records)

**Example Gain**: 50-300x faster for typical workloads

---

### Bitemporal Data Modeling

**Purpose**: Track when things happened vs when we recorded them

**The Three Timelines**:
1. **Valid Time** (Business): When event actually occurred in real world
2. **Transaction Time** (System): When we recorded it in database
3. **Snapshot Time** (Reporting): When included in aggregates/reports

**Use Cases**:
- Regulatory compliance (healthcare, finance)
- Audit requirements
- Time-travel queries ("what did we know on date X?")
- Tracking corrections and adjustments

**Query Pattern**:
```sql
SELECT * FROM records
WHERE valid_from <= target_date 
  AND (valid_to IS NULL OR valid_to >= target_date)
  AND transaction_from <= as_of_date
  AND (transaction_to IS NULL OR transaction_to >= as_of_date)
```

---

### Optimistic Locking for Concurrent Updates

**Problem**: Multiple processes updating same aggregate simultaneously = lost updates

**Solution**: Version-based optimistic locking

**Pattern**:
```
1. Read record with current version number
2. Apply changes locally
3. Update with WHERE clause:
   SET ... , version = version + 1
   WHERE id = ? AND version = current_version
4. If update affects 0 rows → conflict detected → retry
```

**vs Pessimistic Locking**: 
- Pessimistic: Lock during read (serializes operations, slower)
- Optimistic: Only lock during write (better for low-contention scenarios)

**When to Use**: Low-to-medium contention updates

---

### Hybrid Storage: Structured + Flexible

**Problem**: Need both performance (indexed columns) and flexibility (schema evolution)

**Solution**: Combine structured columns with document/JSON fields

**Pattern**:
```
Table: aggregates
- id: primary key
- category: indexed column (top 5 most-queried metrics)
- total_count: indexed column
- created_at: indexed column
- detailed_breakdown: JSON/document field (everything else)
```

**Benefits**:
- Fast queries on common dimensions (use indexed columns)
- Schema flexibility (add fields to JSON without migrations)
- Storage efficiency (JSON compression)

**Query Performance**:
- Indexed columns: Best (5-10ms)
- JSON fields: Good (10-50ms for small datasets)

**Rule of Thumb**: Top 5-10 most-queried fields → columns, rest → JSON

---

### Background Job Queues for Async Processing

**Pattern**: Decouple user actions from heavy processing

**Architecture**:
```
1. User Action (blocking, fast)
   ↓ Write to primary table
   ↓ Queue background job (non-blocking)
   ↓ Return success to user
   
2. Background Worker (async)
   ↓ Poll job queue
   ↓ Process job with retries
   ↓ Update aggregates
```

**Benefits**:
- Fast user experience (<50ms response)
- Automatic retries on failure
- Progress tracking
- Priority queuing
- Horizontal scaling (multiple workers)

**Job Table Schema**:
```
- id, type, payload
- status: pending | processing | completed | failed
- priority: 1-10
- retry_count, max_retries
- error_message
- created_at, started_at, completed_at
```

---

### Incremental Migration Strategy

**Anti-Pattern**: "Big Bang" - rewrite entire system at once
- High risk
- Long downtime
- All-or-nothing success

**Best Practice**: Phased incremental migration
1. Week 1: Add new tables alongside old
2. Week 2: Dual-write to both old and new
3. Week 3: Migrate historical data (background)
4. Week 4: Switch reads to new tables, validate
5. Week 5: Drop old tables after backup + grace period

**Benefits**:
- Low risk (rollback at any phase)
- Zero downtime
- Gradual validation
- Working system at every step

**Key Principle**: Always have a rollback plan

---

### Data Quality Checks (Automated Testing)

**Pattern**: Daily automated checks with alerting

**Check Types**:
1. **Consistency**: Aggregates match source data
2. **Integrity**: No orphaned records
3. **Range**: Values within expected bounds (no negatives)
4. **Freshness**: Data updated within expected timeframe
5. **Completeness**: Required fields populated

**Implementation**:
```
1. Define SQL/query-based checks
2. Run on schedule (daily at 2 AM)
3. Log results (PASS / FAIL / WARN)
4. Alert on failures
5. Track trends over time
```

**Example Check**:
```sql
-- Aggregate totals should match individual records
SELECT 
  CASE WHEN agg_count = detail_count 
    THEN 'PASS' ELSE 'FAIL' 
  END
FROM (SELECT COUNT(*) FROM aggregates) a,
     (SELECT COUNT(DISTINCT key) FROM details) d
```

---

### Performance Benchmarking Best Practices

**Always Measure**:
- Before optimization (baseline)
- After each change (delta)
- In production-like environment
- With realistic data volumes

**What to Measure**:
- Query latency (p50, p95, p99)
- Throughput (requests/second)
- Resource usage (CPU, memory, disk I/O)
- Database query time
- End-to-end request time

**Benchmarking Template**:
```
1. Define success criteria (e.g., <100ms p95)
2. Create reproducible test scenario
3. Measure baseline performance
4. Apply optimization
5. Measure new performance
6. Calculate improvement
7. Document results
8. Monitor in production
```

**Target Metrics** (vary by application):
- Critical user actions: <50ms
- Dashboard loads: <200ms
- Reports: <1s
- Background jobs: <5s

---

### Materialized Views vs Manual Snapshots

**Materialized Views** (PostgreSQL, Oracle):
- Database-managed precomputed results
- Refreshed on schedule or demand
- Query like regular tables
- Automatic maintenance

**Manual Snapshots** (SQLite, NoSQL):
- Application-managed precomputed results
- Refreshed via custom code
- More control over refresh logic
- Works on any database

**Use Materialized Views When**:
- Database supports them natively
- Standard aggregation patterns
- Simple refresh logic

**Use Manual Snapshots When**:
- Database doesn't support materialized views
- Complex refresh logic (differential updates)
- Need control over refresh timing
- Custom aggregation logic

**Architecture Tip**: Design manual snapshots to easily migrate to materialized views later (same table structure, similar refresh logic).

---

### Scalability Thresholds (General Guidelines)

**Small Scale** (<10,000 records):
- Simple queries work fine
- Indexes help but not critical
- Full table scans acceptable
- Aggregations on-demand

**Medium Scale** (10,000-100,000 records):
- Proper indexing required
- Avoid N+1 queries
- Consider caching frequent queries
- Simple aggregations still real-time

**Large Scale** (100,000-1,000,000 records):
- Precomputed aggregates needed (snapshots)
- Query optimization critical
- Partitioning may help
- Background processing for heavy operations

**Very Large Scale** (1M+ records):
- CQRS pattern recommended
- Data warehousing/OLAP for analytics
- Consider specialized databases
- Horizontal scaling

**Rule of Thumb**: If dashboard queries take >200ms, time for precomputed aggregates.

---

---

## Project Commands

### Development
```bash
# Start development server
bun run dev

# Run linter (Biome)
bun run lint

# Auto-fix linting issues
bun run lint:fix

# Type check
bun run type-check
```

### Database
```bash
# Generate migration from schema changes
bun run db:generate

# Run migrations
bun run db:migrate

# Open Drizzle Studio (database UI)
bun run db:studio
```

### Build & Deploy
```bash
# Build all packages
bun run build

# Build specific workspace
bun run build --filter=web

# Start services (PostgreSQL, MinIO, BetterAuth)
docker-compose -f dokploy-dev.yml up -d
```

---

## Key Files & Locations

- **Routes**: `apps/web/app/routes/` - TanStack Start file-based routes
- **API Routers**: `packages/api/src/routers/` - tRPC procedure definitions
- **Database Schema**: `packages/database/src/schema.ts` - Single source of truth
- **Auth Config**: `packages/auth/src/` - Better-Auth configuration
- **UI Components**: `packages/ui/src/components/` - Shared ShadCN components
- **Migrations**: `packages/database/migrations/` - Drizzle migrations

---

## Epic 1 Learnings & Best Practices

### Authentication Flow
- ✅ **MFA Two-Step Pattern**: Never create session until TOTP verified
- ✅ **Role-Based Routing**: Use conditional rendering for Engineer vs Enterprise dashboards
- ✅ **Shared Resources**: Both roles share `/dashboard/profile` for profile editing
- ✅ **OAuth Integration**: BetterAuth handles Google/GitHub with minimal configuration

### Database Schema Management
- ✅ **Single Source of Truth**: All schema in `packages/database/src/schema.ts`
- ✅ **Migration Workflow**: Always use `bun run db:generate` after schema changes
- ✅ **Proper Relations**: Define Drizzle relations for type-safe joins
- ✅ **Nullable Fields**: Use nullable columns for optional data (e.g., `purchaseUrl`)

### UI Development
- ✅ **Native HTML First**: Use native inputs with Tailwind, ShadCN ready for upgrade
- ✅ **Responsive Design**: Mobile-first with Tailwind breakpoints
- ✅ **Component Composition**: Extend ShadCN components, never modify internals
- ✅ **Conditional Rendering**: Split large components by user role or state

### tRPC Best Practices
- ✅ **Input Validation**: Always use Zod schemas on all procedures
- ✅ **Error Handling**: Use TRPCError with appropriate codes (NOT_FOUND, UNAUTHORIZED)
- ✅ **Protected Procedures**: Use `protectedProcedure` for authenticated endpoints
- ✅ **Return Types**: Let TypeScript infer types, avoid explicit annotations

### TypeScript IDE Warnings
- ⚠️ **False Positives**: TypeScript language server may show errors in IDE
- ✅ **Trust Biome**: Our official linter (Biome) is the source of truth
- ✅ **Verification**: Always run `bun run lint` to verify code validity
- ✅ **Ignore IDE Warnings**: If Biome passes, code is valid

---

## Common Patterns (KP AI Store)

### Protected Route with Role Check
```typescript
// apps/web/app/routes/dashboard/index.tsx
export const Route = createFileRoute('/dashboard/')({
  component: DashboardPage,
});

function DashboardPage() {
  // TODO: Fetch user from context
  const userRole: 'ENGINEER' | 'ENTERPRISE' = 'ENGINEER';
  
  if (userRole === 'ENTERPRISE') {
    return <EnterpriseDashboard />;
  }
  return <EngineerDashboard />;
}
```

### tRPC Mutation with Validation
```typescript
// packages/api/src/routers/users.ts
updateProfile: protectedProcedure
  .input(z.object({
    displayName: z.string().min(2),
    bio: z.string().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    const [updatedUser] = await ctx.db
      .update(users)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(users.id, ctx.user.id))
      .returning();
    return updatedUser;
  }),
```

### Two-Step MFA Flow
```typescript
// Step 1: Validate credentials
const response = await users.login({ email, password });

if (response.mfaRequired) {
  // Show TOTP input (do NOT create session)
  setStep('mfa');
  setUserId(response.userId);
} else {
  // No MFA, redirect to dashboard
  window.location.href = '/dashboard';
}

// Step 2: Verify TOTP (if required)
await users.verifyMfa({ userId, totpToken });
// NOW create session and redirect
```

---

## Critical Debugging Learnings

### tRPC Router Registration Issue (Nov 6, 2025)

**Problem**: Analytics endpoints returning 404 "No procedure found" despite router being defined.

**Root Cause**: The main `router.ts` file was only registering `authRouter`, not the other routers (agents, categories, analytics).

**Debugging Process**:
1. Created simplified analytics router with mock data
2. Fixed import paths (`../index` not `../trpc`)
3. Added debug logging to see registered procedures
4. Discovered only auth procedures were registered
5. Found `packages/api/src/router.ts` was incomplete
6. Updated to include all routers

**Fix**:
```typescript
// packages/api/src/router.ts
export const appRouter = router({
	healthCheck: publicProcedure.query(() => "OK"),
	privateData: protectedProcedure.query(({ ctx }) => ({ ... })),
	auth: authRouter,
	agents: agentsRouter,           // ✅ MUST INCLUDE
	categories: categoriesRouter,   // ✅ MUST INCLUDE
	analytics: analyticsRouter,     // ✅ MUST INCLUDE
});
```

**Key Lesson**: When tRPC returns "No procedure found" (404), check:
1. Router is properly exported from feature module
2. Router is imported in main router file
3. Router is registered in appRouter object
4. Use debug logging to verify registered procedures

**Verification**:
```bash
# Test endpoint exists (should return 401 if protected, not 404)
curl "http://localhost:3000/trpc/analytics.getDashboardStats?batch=1&input=%7B%7D"
```

### Common React/TypeScript Errors

**Missing Icon Imports**:
- Error: "Rocket is not defined"
- Fix: Import from lucide-react
- Prevention: Use IDE auto-import, run linter before commit

**Prop Name Mismatches**:
- Error: "Cannot read properties of undefined (reading 'length')"
- Cause: Component expects `data` prop but receives `agents`
- Fix: Match prop names between parent and child components
- Prevention: Use TypeScript interfaces, check prop types

---

## Future Features & Roadmap

### Agent Detail Page Templates (Shopify-style)

**Vision**: Allow engineers to customize how their agent is presented, similar to Shopify's liquid templates.

**Phase 1: Template System Foundation**
- Create 3-5 pre-built templates (Modern, Classic, Minimal, Technical, Enterprise)
- Each template has different layouts, color schemes, and content emphasis
- Engineers select template during agent creation/editing

**Phase 2: Template Customization**
- Visual template editor (drag-and-drop sections)
- Customize colors, fonts, spacing
- Toggle sections on/off (features, pricing, testimonials, FAQ)
- Preview before publishing

**Phase 3: Liquid-style Variables (Advanced)**
- Expose agent data as template variables
- Engineers can write custom HTML/CSS with variable interpolation
- Example: `{{ agent.name }}`, `{{ agent.pricing }}`, `{{ agent.features }}`
- Sandboxed execution for security

**Phase 4: Template Marketplace**
- Community-created templates
- Premium templates by designers
- Template versioning and updates

**Technical Implementation**:
```typescript
// packages/db/src/schema/agents.ts
export const agents = pgTable("agents", {
	// ... existing fields
	templateId: text("template_id").default("modern"),
	templateConfig: jsonb("template_config").$type<{
		colorScheme: string;
		layout: string;
		sections: string[];
		customCSS?: string;
		customVariables?: Record<string, any>;
	}>(),
});

// apps/web/src/routes/agents/$id.tsx
function AgentDetailPage() {
	const { id } = Route.useParams();
	const agent = useQuery(trpc.agents.getById.queryOptions({ id }));
	
	// Load template component dynamically
	const Template = getTemplate(agent.data?.templateId);
	
	return <Template agent={agent.data} config={agent.data?.templateConfig} />;
}
```

**Priority**: Phase 6-7 (after core marketplace features)

---

## Notes

- Update this file as the project evolves
- Document complex bug fixes and their solutions
- Share learnings with the team
- Focus on delivering value while maintaining quality
- When in doubt, ask for clarification
- **Epic 1 completed: 7 stories, full authentication system**

---

**Project**: KP AI Store - AI Agent Marketplace  
**Last Updated**: November 3, 2025  
**Epic 1 Status**: ✅ COMPLETED (7/7 stories)  
**Current Epic**: Ready for Epic 2 - Agent Marketplace

**Major Achievements**:
- Complete authentication system with MFA
- Role-based dashboards (Engineer + Enterprise)
- User profile management
- Database schema foundation
- Monorepo infrastructure with Turborepo + Bun
- Type-safe API layer with tRPC
- UI component library with ShadCN + TailwindCSS
