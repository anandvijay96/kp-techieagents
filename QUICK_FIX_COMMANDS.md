# 🚀 Quick Fix Commands - Role Assignment Issue

## Problem
Engineer role not working - users can't create agents.

## Solution (Run these commands in order)

### 1. Push Database Schema Changes
```bash
cd packages/db
bun run db:push
```
**What it does:** Adds the `role` column to the `user` table

### 2. Update Existing Users
```bash
cd packages/db
bun run update-roles
```
**What it does:** Sets all existing users to ENGINEER role

### 3. Restart Servers
```bash
# Go back to project root
cd ../..

# Start both servers
bun run dev
```
**What it does:** Restarts frontend and backend with new schema

### 4. Clear Browser & Re-login
```
1. Open browser console (F12)
2. Run: localStorage.clear()
3. Refresh page
4. Sign in again
```
**What it does:** Clears old session, gets new session with role

---

## ✅ Verify It Works

After running commands:
1. Login as your test user
2. Go to Dashboard
3. You should see:
   - ✅ 4 stats cards (Downloads, Views, Revenue, Agents)
   - ✅ Downloads chart
   - ✅ Performance table
   - ✅ Activity feed
   - ✅ "Manage Agents" button in top right

---

## 🐛 If Still Not Working

### Check Database
```bash
cd packages/db
bun run db:studio
```
Then open http://localhost:4983 and verify:
- `user` table has `role` column
- Your user has `role = 'ENGINEER'`

### Manual Database Fix
If role is still NULL or wrong:
```sql
-- In Drizzle Studio, run this SQL:
UPDATE user SET role = 'ENGINEER' WHERE email = 'your-email@example.com';
```

---

## 📋 All Commands in One Block

```bash
# 1. Update database
cd packages/db
bun run db:push
bun run update-roles

# 2. Restart servers
cd ../..
bun run dev

# 3. In browser console:
# localStorage.clear()
# Then refresh and login
```

---

**Time to fix:** ~2 minutes  
**Requires restart:** Yes  
**Data loss:** No
