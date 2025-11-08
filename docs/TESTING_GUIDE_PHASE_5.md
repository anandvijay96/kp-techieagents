# Phase 5 Testing Guide

## 🚀 Servers Running

### Backend
- **URL**: http://localhost:3000
- **Status**: ✅ Running
- **Process**: Background command 199

### Frontend
- **URL**: http://localhost:3001
- **Status**: ✅ Running
- **Process**: Background command 200

---

## 🧪 Testing Checklist

### 1. Landing Page (/)
- [ ] Navigate to http://localhost:3001/
- [ ] Verify "Browse Agents" button links to `/agents`
- [ ] Check "Browse Agents" link in navigation
- [ ] Test theme toggle (light/dark)
- [ ] Verify all animations play smoothly

### 2. Authentication (/login)
- [ ] Sign up with new account
- [ ] Set role to "ENGINEER" for full testing
- [ ] Sign in with existing account
- [ ] Verify session persistence

### 3. Dashboard (/dashboard)
- [ ] Navigate to dashboard after login
- [ ] Verify welcome card shows user info
- [ ] Check API status card
- [ ] **ENGINEERS**: Verify "My Agents" card is visible
- [ ] Click "My Agents" card → should go to `/dashboard/agents`
- [ ] **ENTERPRISE**: Verify "My Agents" card is NOT visible

### 4. Browse Agents (/agents)
- [ ] Navigate to `/agents`
- [ ] Test search functionality
- [ ] Switch between category tabs
- [ ] Verify agent cards display correctly
- [ ] Check price badges (Free vs Paid)
- [ ] Verify tags display
- [ ] Test responsive layout (mobile)

### 5. My Agents (/dashboard/agents) - ENGINEER ONLY
- [ ] Navigate to `/dashboard/agents`
- [ ] Verify statistics cards (Total, Published, Drafts)
- [ ] Check agent list loads
- [ ] Test empty state if no agents
- [ ] Verify "Create New Agent" button

### 6. Create Agent (/dashboard/agents/new) - ENGINEER ONLY
- [ ] Click "Create New Agent"
- [ ] Test form validation:
  - Name (min 3 chars)
  - Description (min 20 chars)
  - Summary (min 50 chars)
  - Tags (min 1, max 10)
- [ ] Add multiple tags
- [ ] Remove tags
- [ ] Set price (test $0 for free)
- [ ] Add optional fields (license, GitHub URL, purchase URL)
- [ ] Submit form
- [ ] Verify success toast
- [ ] Verify redirect to agent list
- [ ] Confirm new agent appears in list

### 7. Edit Agent (/dashboard/agents/edit/$id) - ENGINEER ONLY
- [ ] Click "Edit" on an agent card
- [ ] Verify form pre-populates with existing data
- [ ] Modify some fields
- [ ] Save changes
- [ ] Verify success toast
- [ ] Verify redirect to agent list
- [ ] Confirm changes appear in list

### 8. Publish/Unpublish Agent - ENGINEER ONLY
- [ ] Click "Publish" on a draft agent
- [ ] Verify toast notification
- [ ] Confirm status changes to "Published"
- [ ] Verify agent appears on `/agents` browse page
- [ ] Click "Unpublish"
- [ ] Confirm status changes to "Draft"
- [ ] Verify agent no longer on browse page

### 9. Delete Agent - ENGINEER ONLY
- [ ] Click "Delete" on an agent card
- [ ] Verify confirmation dialog appears
- [ ] Cancel deletion → agent remains
- [ ] Delete again and confirm → agent removed
- [ ] Verify success toast
- [ ] Confirm agent no longer in list

### 10. Access Control
- [ ] **As ENTERPRISE user**:
  - [ ] Try to access `/dashboard/agents` → should redirect
  - [ ] Try to access `/dashboard/agents/new` → should redirect
- [ ] **As unauthenticated user**:
  - [ ] Try to access `/dashboard` → should redirect to `/login`
  - [ ] Can access `/agents` browse page
  - [ ] Can access `/` landing page

---

## 🎨 Visual Checks

### Design Consistency
- [ ] All pages use same color scheme
- [ ] Cards have consistent styling (rounded-xl, hover effects)
- [ ] Buttons have consistent heights (h-12 for large)
- [ ] Typography matches landing page
- [ ] Animations are smooth (Framer Motion)
- [ ] Spacing is consistent across pages
- [ ] Navigation is fixed with backdrop blur

### Responsive Design
- [ ] Test on mobile viewport (320px-768px)
- [ ] Test on tablet viewport (768px-1024px)
- [ ] Test on desktop viewport (1024px+)
- [ ] Verify grid layouts adapt correctly
- [ ] Check navigation hamburger menu (if implemented)

### Theme Switching
- [ ] Toggle between light and dark themes
- [ ] Verify all pages respect theme
- [ ] Check cards, buttons, text contrast
- [ ] Verify theme persists on refresh

---

## 🐛 Known Issues to Watch For

### Potential Issues
1. **Port Conflicts**: Backend (3000) or Frontend (3001) may be in use
   - Solution: `taskkill /F /PID <PID>` then restart
   
2. **Database Locked**: SQLite may lock if multiple processes access it
   - Solution: Ensure only one server instance running
   
3. **TypeScript Errors**: May see linting errors in IDE
   - These are often false positives from the IDE parser
   - Check actual compilation in terminal

4. **Form Validation**: Zod errors should be user-friendly
   - If cryptic errors appear, check console for details

5. **Navigation Links**: Ensure all links use TanStack Router `<Link>`
   - Direct `<a>` tags will cause full page reloads

---

## 📊 Database Verification

### Check Data in SQLite
```bash
# Open database
wsl sqlite3 apps/server/local.db

# View agents table
SELECT id, name, price, published, authorId FROM agents;

# View user profiles
SELECT id, displayName, role FROM user_profile;

# Count agents by status
SELECT published, COUNT(*) FROM agents GROUP BY published;

# Exit SQLite
.quit
```

### Expected Schema
- `agents` table with all fields
- `user_profile` with role (ENGINEER/ENTERPRISE)
- `media` table (ready but unused for now)

---

## 🔍 API Testing (Optional)

### tRPC Endpoints
Test directly in browser console on http://localhost:3001/:

```javascript
// List all published agents
await trpc.agents.list.query({ published: true });

// Get user's agents (must be authenticated)
await trpc.agents.myAgents.query();

// Get stats (must be authenticated ENGINEER)
await trpc.agents.getStats.query();
```

---

## ✅ Success Criteria

### Phase 5 is successful if:
1. ✅ Engineers can create agents via form
2. ✅ All form validations work
3. ✅ Agents save to database correctly
4. ✅ Dashboard shows user's agents with stats
5. ✅ Edit functionality works (owner only)
6. ✅ Delete functionality works with confirmation
7. ✅ Publish/unpublish toggles correctly
8. ✅ Public browse page shows published agents
9. ✅ Search and category filtering work
10. ✅ Role-based access control enforced
11. ✅ UI matches landing page design
12. ✅ All animations smooth and performant
13. ✅ Mobile responsive
14. ✅ Theme switching works everywhere

---

## 🎬 Demo Flow

### Complete Demo Walkthrough
1. Start on landing page (/)
2. Click "Browse Agents" → see empty/sample agents
3. Click "Sign Up" → create ENGINEER account
4. After signup, go to Dashboard
5. Click "My Agents" card
6. Click "Create New Agent"
7. Fill out form with test data
8. Submit and see new agent in list
9. Click "Publish" → agent goes live
10. Navigate to /agents → see your published agent
11. Back to My Agents → click "Edit"
12. Update some fields → save
13. Click "Unpublish" → agent becomes draft
14. Click "Delete" → confirm → agent removed

---

## 📝 Test Data

### Sample Agent Data
```
Name: DataAnalyzer Pro
Description: Advanced AI agent for data analysis and visualization
Summary: DataAnalyzer Pro is a powerful AI agent designed to help businesses make sense of their data. It can analyze large datasets, identify patterns, generate insights, and create beautiful visualizations. Perfect for data scientists, analysts, and business intelligence teams.
Tags: analytics, data-science, visualization, ai, automation
Price: $49.00 ($4900 cents)
License: MIT
GitHub: https://github.com/test/dataanalyzer
Purchase: https://example.com/buy/dataanalyzer
```

---

## 🚀 Next Steps After Testing

### If All Tests Pass
1. ✅ Mark Phase 5 as complete
2. ✅ Document any issues found
3. ✅ Proceed to Phase 6: Agent Detail Pages + Media Upload

### If Issues Found
1. Document specific issues with steps to reproduce
2. Prioritize by severity (blocking, major, minor)
3. Fix blocking issues before proceeding
4. Log minor issues for future improvements

---

**Happy Testing! 🎉**

Phase 5 represents a major milestone - the core functionality of the marketplace is now complete!
