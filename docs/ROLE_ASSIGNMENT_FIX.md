# Role Assignment Fix - ENGINEER Role Not Working

**Issue:** Users signing up as "ENGINEER" are not seeing the engineer dashboard or "Create Agent" options.

**Root Cause:** The `role` field was not being stored in the database during sign-up.

---

## 🔧 Fixes Applied

### 1. **Database Schema Updated**
**File:** `packages/db/src/schema/auth.ts`

Added `role` field to the `user` table:
```typescript
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  image: text("image"),
  role: text("role", { enum: ["ENGINEER", "ENTERPRISE", "ADMIN"] })
    .notNull()
    .default("ENTERPRISE"), // ✅ NEW FIELD
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
```

### 2. **Better-Auth Configuration Updated**
**File:** `packages/auth/src/index.ts`

Configured Better-Auth to accept `role` as an additional field:
```typescript
export const auth = betterAuth<BetterAuthOptions>({
  // ... other config
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "ENTERPRISE",
        input: true, // ✅ Allow role to be set during sign-up
      },
    },
  },
  // ... rest of config
});
```

### 3. **Sign-Up Form Updated**
**File:** `apps/web/src/components/sign-up-form.tsx`

Updated to pass `role` to Better-Auth:
```typescript
await authClient.signUp.email(
  {
    email: value.email,
    password: value.password,
    name: value.name,
    callbackURL: "/dashboard",
    data: {
      role: value.role, // ✅ Pass role from form
    },
  },
  // ... handlers
);
```

### 4. **Migration Script Created**
**File:** `packages/db/migrations/add_role_to_user.sql`

SQL migration to add the role column:
```sql
ALTER TABLE user ADD COLUMN role TEXT NOT NULL DEFAULT 'ENTERPRISE' 
  CHECK(role IN ('ENGINEER', 'ENTERPRISE', 'ADMIN'));

UPDATE user SET role = 'ENGINEER' WHERE email LIKE '%engineer%' OR email LIKE '%test%';

CREATE INDEX IF NOT EXISTS idx_user_role ON user(role);
```

### 5. **User Role Update Script**
**File:** `packages/db/scripts/update-user-roles.ts`

Script to update existing users:
```typescript
// Updates all existing users to ENGINEER role
// Run with: cd packages/db && bun run update-roles
```

---

## 🚀 How to Apply the Fix

### Step 1: Push Schema Changes
```bash
cd packages/db
bun run db:push
```

This will add the `role` column to the `user` table.

### Step 2: Update Existing Users
```bash
cd packages/db
bun run update-roles
```

This will set all existing users to ENGINEER role.

### Step 3: Restart Servers
```bash
# Stop all servers (Ctrl+C)

# From project root
cd techieagents/techieagents
bun run dev
```

### Step 4: Test
1. **Existing Users:** Sign out and sign back in
2. **New Users:** Sign up with "Engineer" selected
3. **Verify:** Dashboard should show analytics and "Manage Agents" button

---

## ✅ Verification Checklist

After applying the fix:

- [ ] Database has `role` column in `user` table
- [ ] Existing test user has role = 'ENGINEER'
- [ ] Sign-up form shows role selector
- [ ] New sign-ups save role correctly
- [ ] Engineer dashboard shows:
  - [ ] 4 stats cards
  - [ ] Downloads chart
  - [ ] Performance table
  - [ ] Activity feed
  - [ ] "Manage Agents" button
- [ ] Enterprise dashboard shows:
  - [ ] Welcome card
  - [ ] Browse agents card

---

## 🐛 Troubleshooting

### Issue: Role still not showing after fix

**Solution 1: Clear session and re-login**
```bash
# In browser console
localStorage.clear();
# Then refresh and login again
```

**Solution 2: Check database directly**
```bash
cd packages/db
bun run db:studio
# Open http://localhost:4983
# Check user table for role column
```

**Solution 3: Manually update user in database**
```sql
-- In Drizzle Studio or SQL client
UPDATE user SET role = 'ENGINEER' WHERE email = 'your-email@example.com';
```

### Issue: "Manage Agents" button not showing

**Check:**
1. User role is actually 'ENGINEER' in database
2. Session includes role field
3. Dashboard role check: `session?.user.role === "ENGINEER"`

**Debug:**
```typescript
// Add to dashboard.tsx temporarily
console.log("Session:", session);
console.log("User role:", session?.user.role);
console.log("Is engineer:", session?.user.role === "ENGINEER");
```

---

## 📊 Database Schema

### Before Fix
```typescript
user {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  createdAt: Date
  updatedAt: Date
  // ❌ No role field
}
```

### After Fix
```typescript
user {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role: "ENGINEER" | "ENTERPRISE" | "ADMIN" // ✅ NEW
  createdAt: Date
  updatedAt: Date
}
```

---

## 🎯 Expected Behavior

### Engineer User
- **Dashboard:** Full analytics dashboard
- **Navigation:** "Manage Agents" in dropdown
- **Capabilities:**
  - Create agents
  - Edit own agents
  - View analytics
  - Track downloads

### Enterprise User
- **Dashboard:** Simple welcome dashboard
- **Navigation:** "Browse Agents" in dropdown
- **Capabilities:**
  - Browse agents
  - View agent details
  - Purchase agents (future)

### Admin User (Future)
- **Dashboard:** Platform-wide analytics
- **Navigation:** "Admin Panel" in dropdown
- **Capabilities:**
  - All engineer capabilities
  - Manage categories
  - Approve/reject agents
  - Manage users
  - View audit logs

---

## 📝 Related Files

### Modified Files
1. `packages/db/src/schema/auth.ts` - Added role field
2. `packages/auth/src/index.ts` - Configured additionalFields
3. `apps/web/src/components/sign-up-form.tsx` - Pass role on sign-up

### New Files
1. `packages/db/migrations/add_role_to_user.sql` - Migration
2. `packages/db/scripts/update-user-roles.ts` - Update script
3. `docs/ROLE_ASSIGNMENT_FIX.md` - This document

### Files to Check
1. `apps/web/src/routes/dashboard.tsx` - Role-based rendering
2. `apps/web/src/components/navigation.tsx` - Role-based menu items

---

## 🔄 Next Steps After Fix

Once role assignment is working:

1. **Test Engineer Flow:**
   - Sign up as engineer
   - See analytics dashboard
   - Click "Manage Agents"
   - Create a new agent

2. **Test Enterprise Flow:**
   - Sign up as enterprise
   - See simple dashboard
   - Browse agents
   - View agent details

3. **Proceed with Week 3-4 Tasks:**
   - Enhanced agent form (30+ fields)
   - Download tracking
   - Page view tracking
   - RBAC foundation

---

**Status:** ✅ Fix Applied  
**Testing Required:** Yes  
**Breaking Changes:** No (backward compatible with default role)

---

End of Fix Documentation
