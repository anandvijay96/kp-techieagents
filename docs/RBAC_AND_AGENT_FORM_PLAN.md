# RBAC & Enhanced Agent Form Planning

**Created:** January 6, 2025  
**Status:** Planning Phase

---

## 🔐 RBAC (Role-Based Access Control) Plan

### Current State

#### Roles Defined
We have 3 roles in the database schema:
1. **ENGINEER** - Can create and manage their own agents
2. **ENTERPRISE** - Can browse and purchase agents
3. **ADMIN** - Will have full platform control (to be implemented)

#### Existing Permissions
```typescript
// Current permissions in code
ENGINEER:
  - Create agents
  - Edit own agents
  - Delete own agents
  - Publish/unpublish own agents
  - View own analytics

ENTERPRISE:
  - Browse agents
  - View agent details
  - Purchase agents (future)

ADMIN:
  - (Not yet implemented)
```

### RBAC Implementation Plan

#### Phase 1: Admin Role Foundation (Week 5)
**Tasks:**
- [ ] Add ADMIN role check middleware
- [ ] Create admin-only tRPC procedures
- [ ] Protect admin routes in frontend
- [ ] Add role assignment capability (admin only)
- [ ] Create admin dashboard layout

**Files to Modify:**
- `packages/api/src/middleware/admin.ts` (new)
- `packages/api/src/routers/admin.ts` (new)
- `apps/web/src/routes/admin/` (new folder)

#### Phase 2: Admin Permissions (Week 5)
**Admin Capabilities:**
```typescript
ADMIN (Full Access):
  ✅ Manage Categories
    - Create categories
    - Edit categories
    - Delete categories
    - Toggle visibility (showOnLanding, showOnBrowse)
    - Reorder categories

  ✅ Moderate Agents
    - View all agents (published + unpublished)
    - Approve/reject agent submissions
    - Edit any agent
    - Delete any agent
    - Force publish/unpublish

  ✅ Manage Users
    - View all users
    - Assign roles
    - Suspend/ban users
    - View user activity
    - Export user data

  ✅ Platform Analytics
    - View platform-wide stats
    - Revenue reports
    - User growth metrics
    - Popular categories/agents

  ✅ Audit Logs
    - View all admin actions
    - Filter by user/action/date
    - Export logs
```

#### Phase 3: Permission Guards (Week 5)
**Frontend Route Protection:**
```typescript
// apps/web/src/utils/rbac.ts (new)
export const canAccessAdmin = (user: User) => user.role === "ADMIN";
export const canCreateAgent = (user: User) => user.role === "ENGINEER";
export const canEditAgent = (user: User, agentOwnerId: string) => 
  user.role === "ADMIN" || user.id === agentOwnerId;
export const canDeleteAgent = (user: User, agentOwnerId: string) => 
  user.role === "ADMIN" || user.id === agentOwnerId;
export const canManageCategories = (user: User) => user.role === "ADMIN";
export const canManageUsers = (user: User) => user.role === "ADMIN";
```

**Backend Middleware:**
```typescript
// packages/api/src/middleware/admin.ts (new)
export const requireAdmin = middleware(({ ctx, next }) => {
  if (!ctx.session?.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (ctx.session.user.role !== "ADMIN") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

// Usage in routers
export const adminRouter = router({
  getAllUsers: protectedProcedure
    .use(requireAdmin)
    .query(async () => {
      // Admin-only logic
    }),
});
```

#### Phase 4: Audit Logging (Week 5)
**Create Audit Log Table:**
```typescript
// packages/db/src/schema/audit.ts (new)
export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  action: text("action").notNull(), // "CREATE_AGENT", "DELETE_USER", etc.
  entityType: text("entity_type"), // "agent", "user", "category"
  entityId: text("entity_id"),
  details: text("details"), // JSON string
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" }),
});
```

---

## 📝 Enhanced Agent Submission Form

### Current Form (Phase 5)
**Location:** `/dashboard/agents/new`

**Current Fields:**
1. Agent Name
2. Description
3. Long Description
4. Tags (array)
5. Price
6. Published (toggle)

### Enhanced Form (Week 3-4)

#### Additional Fields to Add

**Basic Information:**
- [x] Name (existing)
- [x] Short Description (existing)
- [x] Long Description (existing)
- [ ] **Tagline** - One-line pitch (50 chars)
- [ ] **Category** - Select from dynamic categories
- [ ] **Version** - Semantic versioning (e.g., 1.0.0)
- [ ] **License** - Dropdown (MIT, Apache, GPL, Commercial, etc.)
- [ ] **Homepage URL** - External link
- [ ] **Documentation URL** - Link to docs
- [ ] **GitHub Repository** - Source code link (optional)

**Pricing & Monetization:**
- [x] Price (existing)
- [ ] **Pricing Model** - Dropdown:
  - Free
  - One-time purchase
  - Subscription (monthly)
  - Subscription (annual)
  - Pay-per-use
- [ ] **Free Trial** - Toggle + duration (days)
- [ ] **Refund Policy** - Text area

**Technical Details:**
- [x] Tags (existing)
- [ ] **Supported Platforms** - Multi-select:
  - Web
  - Desktop (Windows, macOS, Linux)
  - Mobile (iOS, Android)
  - API Only
- [ ] **Programming Languages** - Multi-select
- [ ] **Frameworks** - Multi-select (React, Vue, Angular, etc.)
- [ ] **API Integrations** - Multi-select (OpenAI, Anthropic, etc.)
- [ ] **System Requirements** - Text area

**Media & Assets:**
- [ ] **Logo/Icon** - Image upload (will be added in Week 7)
- [ ] **Screenshots** - Multiple image uploads (Week 7)
- [ ] **Demo Video** - YouTube/Vimeo URL
- [ ] **Demo URL** - Live demo link

**Support & Documentation:**
- [ ] **Documentation Type** - Dropdown:
  - README only
  - Wiki
  - Dedicated docs site
  - Interactive tutorial
- [ ] **Support Email** - Email input
- [ ] **Discord/Slack** - Community link
- [ ] **Support Level** - Dropdown:
  - Community support only
  - Email support
  - Priority support
  - Enterprise support

**Features & Capabilities:**
- [ ] **Key Features** - Bullet points (array of strings)
- [ ] **Use Cases** - Array of use case descriptions
- [ ] **Limitations** - Text area (what it can't do)

**Compliance & Security:**
- [ ] **GDPR Compliant** - Toggle
- [ ] **SOC 2 Certified** - Toggle
- [ ] **Data Storage Location** - Dropdown (US, EU, Asia, etc.)
- [ ] **Security Features** - Multi-select:
  - End-to-end encryption
  - SSO support
  - Role-based access
  - Audit logs

**SEO & Discovery:**
- [ ] **SEO Title** - Override default (60 chars)
- [ ] **SEO Description** - Meta description (160 chars)
- [ ] **Keywords** - For search (array)

**Status & Publishing:**
- [x] Published (existing)
- [ ] **Visibility** - Dropdown:
  - Public (everyone)
  - Unlisted (only via link)
  - Private (invited users only)
- [ ] **Approval Status** - Admin-only field:
  - Pending review
  - Approved
  - Rejected
  - Flagged
- [ ] **Rejection Reason** - Admin notes (if rejected)

### Database Schema Updates

```typescript
// packages/db/src/schema/agents.ts

export const agents = sqliteTable("agents", {
  // Existing fields
  id: text("id").primaryKey(),
  creatorId: text("creator_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  longDescription: text("long_description"),
  tags: text("tags").notNull(), // JSON array
  price: integer("price").default(0),
  published: integer("published", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),

  // NEW FIELDS TO ADD
  tagline: text("tagline"), // 50 char pitch
  categoryId: text("category_id"), // FK to categories
  version: text("version").default("1.0.0"),
  license: text("license").default("MIT"),
  homepageUrl: text("homepage_url"),
  documentationUrl: text("documentation_url"),
  repositoryUrl: text("repository_url"),
  
  pricingModel: text("pricing_model").default("one_time"), // free, one_time, monthly, annual, pay_per_use
  hasFreeTrialToggle: integer("has_free_trial", { mode: "boolean" }).default(false),
  freeTrialDays: integer("free_trial_days"),
  refundPolicy: text("refund_policy"),
  
  supportedPlatforms: text("supported_platforms"), // JSON array
  programmingLanguages: text("programming_languages"), // JSON array
  frameworks: text("frameworks"), // JSON array
  apiIntegrations: text("api_integrations"), // JSON array
  systemRequirements: text("system_requirements"),
  
  logoUrl: text("logo_url"),
  screenshots: text("screenshots"), // JSON array of URLs
  demoVideoUrl: text("demo_video_url"),
  demoUrl: text("demo_url"),
  
  documentationType: text("documentation_type").default("readme"),
  supportEmail: text("support_email"),
  communityUrl: text("community_url"),
  supportLevel: text("support_level").default("community"),
  
  keyFeatures: text("key_features"), // JSON array
  useCases: text("use_cases"), // JSON array
  limitations: text("limitations"),
  
  gdprCompliant: integer("gdpr_compliant", { mode: "boolean" }).default(false),
  soc2Certified: integer("soc2_certified", { mode: "boolean" }).default(false),
  dataStorageLocation: text("data_storage_location"),
  securityFeatures: text("security_features"), // JSON array
  
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  keywords: text("keywords"), // JSON array
  
  visibility: text("visibility").default("public"), // public, unlisted, private
  approvalStatus: text("approval_status").default("pending"), // pending, approved, rejected, flagged
  rejectionReason: text("rejection_reason"),
});
```

### Form UI Design

**Multi-Step Form (Enhanced):**
1. **Step 1: Basic Info** (existing + tagline, category)
2. **Step 2: Pricing** (enhanced with models, trials)
3. **Step 3: Technical Details** (platforms, languages, APIs)
4. **Step 4: Media** (logo, screenshots, demo - placeholders for Week 7)
5. **Step 5: Documentation & Support** (docs, support channels)
6. **Step 6: Features & Use Cases** (key features, use cases)
7. **Step 7: Compliance** (GDPR, SOC2, security)
8. **Step 8: SEO** (titles, descriptions, keywords)
9. **Step 9: Review & Submit** (preview + submit)

### Validation Rules

```typescript
// packages/api/src/routers/agents.ts
const agentSchema = z.object({
  // ... existing fields
  tagline: z.string().max(50).optional(),
  categoryId: z.string().optional(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/), // Semantic versioning
  license: z.enum(["MIT", "Apache", "GPL", "Commercial", "Proprietary"]),
  homepageUrl: z.string().url().optional(),
  supportEmail: z.string().email().optional(),
  // ... other fields
});
```

---

## 🎯 Week 3-4 Updated Task List

### Week 3-4: Agent Detail Pages & Enhanced Forms 🟡

#### Completed ✅
- Dashboard integration
- Agent detail page
- Error message improvements

#### In Progress / To Do 🔲

**Priority 1: Fix Current Issues**
- [x] Fix StatsCard icon type error
- [ ] Ensure backend server is running
- [ ] Verify tRPC routes are accessible
- [ ] Test dashboard loads without errors

**Priority 2: Download Tracking**
- [ ] Create download endpoint
- [ ] Track in `agent_downloads` table
- [ ] Update `agent_metrics` counters
- [ ] Generate download links
- [ ] Handle authentication

**Priority 3: Page View Tracking**
- [ ] Track views in `agent_views` table
- [ ] Update view counter on detail page
- [ ] Add view analytics

**Priority 4: Enhanced Agent Form**
- [ ] Add new fields to database schema
- [ ] Update agent creation form (9 steps)
- [ ] Update agent edit form
- [ ] Add validation for new fields
- [ ] Add category selection dropdown
- [ ] Add multi-select components for platforms, languages, etc.
- [ ] Update tRPC schemas

**Priority 5: RBAC Foundation**
- [ ] Add admin role check middleware
- [ ] Create admin-only procedures
- [ ] Protect admin routes
- [ ] Add role-based UI visibility

---

## 📍 Where Engineers Add Agents

### Current Location
**Route:** `/dashboard/agents/new`  
**How to Access:**
1. Sign in as Engineer
2. Go to Dashboard
3. Click "Manage My Agents"
4. Click "Create New Agent" button

### Future Improvements (Week 3-4)
- Add "Create Agent" CTA on main dashboard
- Add floating action button on dashboard
- Add "Submit Your Agent" in navigation dropdown
- Add promotional banner for first-time users

---

## 🗓️ Timeline

### Week 3-4 (Current)
- Fix toast errors
- Download tracking
- Enhanced agent form
- RBAC foundation

### Week 5-6
- Full admin interface
- Category management UI
- Agent approval workflow
- User management

### Week 7
- Media upload
- Screenshot carousel
- Logo/icon uploads
- Image optimization

### Week 8
- Production deployment
- Monitoring setup
- Performance optimization

---

**Status:** Ready to implement  
**Next Steps:** Fix toast errors, then enhance agent form
