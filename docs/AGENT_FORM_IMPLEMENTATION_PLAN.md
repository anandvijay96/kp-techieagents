# Enhanced Agent Submission Form - Implementation Plan

**Priority:** 1 (HIGH)  
**Status:** 🟡 In Progress  
**Target:** Create comprehensive 9-step agent submission form

---

## 📋 Overview

Transform the basic 3-step agent form into a comprehensive 9-step form with 30+ fields, enabling engineers to provide detailed information about their AI agents.

---

## 🎯 Goals

1. **Comprehensive Data Collection**: Capture all necessary agent information
2. **Excellent UX**: Multi-step form with progress indicator
3. **Validation**: Client and server-side validation
4. **Type Safety**: Full TypeScript coverage
5. **Accessibility**: WCAG 2.1 AA compliant

---

## 📊 Form Structure (9 Steps)

### Step 1: Basic Information
- Agent name (required)
- Tagline (50 char pitch) (required)
- Category selection (dropdown from DB) (required)
- Short description (required)
- Long description (optional)

### Step 2: Pricing & Licensing
- Pricing model (Free, Freemium, Paid, Enterprise)
- Price (if paid)
- Free trial days
- License type (MIT, Apache, GPL, Proprietary, etc.)
- Version number (semantic versioning)

### Step 3: Technical Details
- Supported platforms (multi-select: Web, Desktop, Mobile, API, CLI)
- Programming languages (multi-select: Python, JavaScript, TypeScript, etc.)
- Frameworks (multi-select: React, Vue, FastAPI, etc.)
- API integrations (multi-select: OpenAI, Anthropic, Google, etc.)
- System requirements

### Step 4: Media & Assets
- Logo upload (placeholder for now)
- Screenshots upload (placeholder for now)
- Demo video URL (YouTube, Vimeo)
- Documentation URL
- GitHub URL

### Step 5: Features & Use Cases
- Key features (array of strings, min 3)
- Use cases (array of strings, min 2)
- Limitations (optional)
- Roadmap (optional)

### Step 6: Support & Documentation
- Support email (required)
- Community URL (Discord, Slack, etc.)
- Support level (Community, Email, Priority, Enterprise)
- Documentation quality (Basic, Comprehensive, Interactive)
- Update frequency (Weekly, Monthly, Quarterly)

### Step 7: Compliance & Security
- GDPR compliant (toggle)
- SOC2 certified (toggle)
- Data storage location (dropdown)
- Privacy policy URL
- Terms of service URL
- Security measures description

### Step 8: SEO & Discovery
- SEO title (60 chars)
- SEO description (160 chars)
- Keywords (comma-separated, max 10)
- Tags (from predefined list)
- Target audience

### Step 9: Review & Submit
- Preview all entered data
- Terms acceptance checkbox
- Submit button
- Save as draft button

---

## 🗄️ Database Schema Updates

### New Fields for `agents` Table

```typescript
// packages/db/src/schema/agents.ts

export const agents = pgTable("agents", {
	// ... existing fields (id, name, description, etc.)
	
	// Basic Info
	tagline: text("tagline").notNull(), // 50 char pitch
	categoryId: text("category_id").references(() => categories.id),
	
	// Pricing & Licensing
	pricingModel: text("pricing_model").notNull().default("free"), // free, freemium, paid, enterprise
	price: integer("price"), // in cents
	freeTrialDays: integer("free_trial_days"),
	license: text("license").notNull().default("MIT"),
	version: text("version").notNull().default("1.0.0"),
	
	// Technical Details
	supportedPlatforms: jsonb("supported_platforms").$type<string[]>().default([]),
	programmingLanguages: jsonb("programming_languages").$type<string[]>().default([]),
	frameworks: jsonb("frameworks").$type<string[]>().default([]),
	apiIntegrations: jsonb("api_integrations").$type<string[]>().default([]),
	systemRequirements: text("system_requirements"),
	
	// Media & Assets
	logoUrl: text("logo_url"),
	screenshots: jsonb("screenshots").$type<string[]>().default([]),
	demoVideoUrl: text("demo_video_url"),
	documentationUrl: text("documentation_url"),
	
	// Features & Use Cases
	keyFeatures: jsonb("key_features").$type<string[]>().notNull().default([]),
	useCases: jsonb("use_cases").$type<string[]>().notNull().default([]),
	limitations: text("limitations"),
	roadmap: text("roadmap"),
	
	// Support & Documentation
	supportEmail: text("support_email").notNull(),
	communityUrl: text("community_url"),
	supportLevel: text("support_level").notNull().default("community"), // community, email, priority, enterprise
	documentationQuality: text("documentation_quality").default("basic"),
	updateFrequency: text("update_frequency").default("monthly"),
	
	// Compliance & Security
	gdprCompliant: integer("gdpr_compliant", { mode: "boolean" }).default(false),
	soc2Certified: integer("soc2_certified", { mode: "boolean" }).default(false),
	dataStorageLocation: text("data_storage_location"),
	privacyPolicyUrl: text("privacy_policy_url"),
	termsOfServiceUrl: text("terms_of_service_url"),
	securityMeasures: text("security_measures"),
	
	// SEO & Discovery
	seoTitle: text("seo_title"),
	seoDescription: text("seo_description"),
	keywords: jsonb("keywords").$type<string[]>().default([]),
	targetAudience: text("target_audience"),
	
	// Admin & Moderation
	visibility: text("visibility").notNull().default("draft"), // draft, pending, published, rejected
	approvalStatus: text("approval_status").default("pending"),
	rejectionReason: text("rejection_reason"),
	
	// ... existing fields (timestamps, etc.)
});
```

---

## 🎨 UI Components Needed

### Form Components
- `MultiStepForm` - Main form wrapper with progress indicator
- `FormStep` - Individual step wrapper
- `CategorySelect` - Dropdown with icons
- `MultiSelect` - For platforms, languages, frameworks
- `TagInput` - For keywords and tags
- `ArrayInput` - For features and use cases
- `PricingSelector` - Pricing model selector
- `ComplianceToggles` - GDPR, SOC2 toggles
- `FormPreview` - Review step preview

### Validation Components
- Character counter for limited fields
- Real-time validation feedback
- Error messages
- Success indicators

---

## 🔧 Implementation Steps

### Phase 1: Database Schema (30 min)
1. Update `agents` table schema
2. Create migration
3. Test schema changes

### Phase 2: tRPC Schema & Validation (30 min)
1. Update Zod schemas for all new fields
2. Update create agent mutation
3. Update edit agent mutation
4. Add validation rules

### Phase 3: Form UI - Steps 1-3 (1 hour)
1. Create multi-step form wrapper
2. Implement Step 1: Basic Info
3. Implement Step 2: Pricing
4. Implement Step 3: Technical Details

### Phase 4: Form UI - Steps 4-6 (1 hour)
1. Implement Step 4: Media (placeholders)
2. Implement Step 5: Features & Use Cases
3. Implement Step 6: Support & Documentation

### Phase 5: Form UI - Steps 7-9 (1 hour)
1. Implement Step 7: Compliance
2. Implement Step 8: SEO
3. Implement Step 9: Review & Submit

### Phase 6: Integration & Testing (30 min)
1. Connect form to tRPC mutations
2. Test all validations
3. Test save as draft
4. Test submit flow
5. Test error handling

---

## 🧪 Testing Checklist

- [ ] All fields validate correctly
- [ ] Multi-step navigation works
- [ ] Progress indicator updates
- [ ] Save as draft works
- [ ] Submit creates agent
- [ ] Error messages display
- [ ] Loading states work
- [ ] Form persists on refresh (draft)
- [ ] Mobile responsive
- [ ] Keyboard navigation works
- [ ] Screen reader accessible

---

## 📝 Success Criteria

1. ✅ Form has 9 steps with clear progress
2. ✅ All 30+ fields implemented
3. ✅ Client and server validation
4. ✅ Save as draft functionality
5. ✅ Submit creates agent in database
6. ✅ Mobile responsive
7. ✅ Accessible (WCAG 2.1 AA)
8. ✅ Engineers can create agents end-to-end

---

## 🚀 Next Steps After Completion

1. Implement media upload (Week 7)
2. Add agent editing capability
3. Add agent deletion
4. Add agent duplication
5. Add version management
6. Add approval workflow (admin)

---

**Estimated Time:** 4-5 hours  
**Priority:** HIGH  
**Blockers:** None (all dependencies ready)
