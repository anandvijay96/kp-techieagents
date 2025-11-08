# Dashboard Testing Checklist

## Pre-Test Setup
- [ ] Backend running on port 3000
- [ ] Frontend running on port 3001
- [ ] Logged in as ENGINEER role
- [ ] Database has role column

## Test 1: Backend Health Check
```bash
curl http://localhost:3000/
# Expected: "OK"
```

## Test 2: Analytics Endpoints (Manual)
```bash
# Get session first (need auth cookie)
curl http://localhost:3000/api/auth/get-session

# Test getDashboardStats
curl "http://localhost:3000/trpc/analytics.getDashboardStats?batch=1&input=%7B%7D"

# Test getDownloadTrend
curl "http://localhost:3000/trpc/analytics.getDownloadTrend?batch=1&input=%7B%220%22%3A%7B%22days%22%3A30%7D%7D"

# Test getAgentPerformance
curl "http://localhost:3000/trpc/analytics.getAgentPerformance?batch=1&input=%7B%7D"

# Test getRecentActivity
curl "http://localhost:3000/trpc/analytics.getRecentActivity?batch=1&input=%7B%220%22%3A%7B%22limit%22%3A10%7D%7D"
```

## Test 3: Frontend Dashboard
1. Navigate to http://localhost:3001/dashboard
2. Should see:
   - [ ] "Dashboard" heading
   - [ ] "Welcome back, [name]" text
   - [ ] "Manage Agents" button (top right)
   - [ ] 4 stats cards showing zeros
   - [ ] Downloads chart (empty state)
   - [ ] Performance table (empty state)
   - [ ] Activity feed (empty state)
3. Should NOT see:
   - [ ] Toast error messages
   - [ ] 404 errors in console
   - [ ] Loading spinner stuck

## Test 4: Role Check
1. Check browser console for:
   ```
   Session: { user: { role: "ENGINEER", ... } }
   ```
2. Verify isEngineer = true

## Test 5: Error States
1. Sign out
2. Try to access /dashboard
3. Should redirect to /login

## Expected Results

### Dashboard Stats Response:
```json
{
  "totalAgents": 0,
  "publishedAgents": 0,
  "draftAgents": 0,
  "totalDownloads": 0,
  "totalViews": 0,
  "totalRevenue": 0,
  "downloadsTrend": 0,
  "viewsTrend": 0,
  "revenueTrend": 0
}
```

### Download Trend Response:
```json
[]
```

### Agent Performance Response:
```json
[]
```

### Recent Activity Response:
```json
[]
```

## Success Criteria
- ✅ No 404 errors
- ✅ No toast error messages
- ✅ Dashboard loads with empty states
- ✅ All components render
- ✅ "Manage Agents" button visible
- ✅ Stats show "0" not "undefined"

## If Tests Fail

### 404 Errors Still Happening
1. Check backend logs for route registration
2. Verify analytics router is imported correctly
3. Restart backend server

### Role Not Working
1. Run: `cd packages/db && bun run update-roles`
2. Clear browser localStorage
3. Sign out and sign in again

### Dashboard Not Rendering
1. Check browser console for errors
2. Verify session has role field
3. Check network tab for API responses

---

**Test Date:** [Fill in]  
**Tester:** [Fill in]  
**Result:** [Pass/Fail]  
**Notes:** [Add any observations]
