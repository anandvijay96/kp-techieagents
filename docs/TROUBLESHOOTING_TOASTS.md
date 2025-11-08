# Troubleshooting Toast Errors

## Issue: "No procedure found on path" errors

### Symptoms
- Toast messages showing "No procedure found on path 'agents.list'"
- Toast messages showing "No procedure found on path 'categories.list'"
- Browse page shows "Unable to connect to server"

### Root Cause
The backend API server is not running or not accessible.

### Solution

#### 1. Start the Backend Server

**Option A: Start both frontend and backend**
```bash
# From project root
bun run dev
```

**Option B: Start backend separately**
```bash
# Terminal 1: Backend
cd apps/server
bun run dev

# Terminal 2: Frontend
cd apps/web
bun run dev
```

#### 2. Verify Backend is Running

Check if backend is accessible:
- Backend should be running on: `http://localhost:3000`
- Frontend should be running on: `http://localhost:3001`

Test backend health:
```bash
curl http://localhost:3000/api/health
```

#### 3. Check Environment Variables

Verify `.env` files exist:
- `/apps/web/.env` - Frontend config
- `/apps/server/.env` - Backend config

Required variables:
```env
# Frontend (.env)
VITE_API_URL=http://localhost:3000

# Backend (.env)
DATABASE_URL=file:./local.db
BETTER_AUTH_SECRET=your-secret-key-here
BETTER_AUTH_URL=http://localhost:3000
```

#### 4. Check Database

Ensure database exists and migrations have run:
```bash
cd packages/db
bun run push  # Push schema to database
bun run seed  # Seed categories (if needed)
```

### Additional Checks

#### Verify tRPC Routes
All routers are registered in `packages/api/src/routers/index.ts`:
- ✅ agents
- ✅ categories
- ✅ analytics

#### Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Filter by "Fetch/XHR"
4. Look for failed requests to `/api/trpc/*`
5. Check the error response

### Common Errors

#### Error: "ECONNREFUSED"
**Cause:** Backend server not running  
**Fix:** Start backend server

#### Error: "404 Not Found"
**Cause:** Wrong API URL  
**Fix:** Check `VITE_API_URL` in frontend `.env`

#### Error: "CORS"
**Cause:** CORS not configured  
**Fix:** Check Hono CORS middleware in backend

#### Error: "Unauthorized"
**Cause:** Session expired or auth issue  
**Fix:** Sign out and sign in again

### Prevention

**Always start both servers:**
1. Backend on port 3000
2. Frontend on port 3001

**Use workspace script:**
```bash
# From project root
bun run dev  # Starts both servers
```

### Quick Fix Checklist

- [ ] Backend server running on port 3000?
- [ ] Frontend server running on port 3001?
- [ ] Database file exists?
- [ ] Environment variables set?
- [ ] Logged in with valid session?
- [ ] Browser console shows no CORS errors?
- [ ] Network tab shows successful API calls?

---

**Last Updated:** January 6, 2025  
**Status:** Active troubleshooting guide
