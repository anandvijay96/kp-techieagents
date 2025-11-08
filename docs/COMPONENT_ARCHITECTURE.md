# Component Architecture - TechieAgents

**Last Updated:** November 6, 2025  
**Purpose:** Enforce modular, maintainable component structure

---

## 🎯 Core Principles

### 1. Single Responsibility Principle
**Rule**: Each component does ONE thing well.

**Bad** ❌:
```tsx
// 500-line component handling everything
function AgentForm() {
  // State for 20 fields
  // Validation logic
  // API calls
  // All JSX for tabs, fields, buttons
  return <div>...</div>; // 400 lines of JSX
}
```

**Good** ✅:
```tsx
// Route component: orchestration only
function AgentFormPage() {
  const form = useAgentForm();
  return (
    <FormLayout>
      <AgentFormTabs form={form} />
    </FormLayout>
  );
}

// Tab component: section organization
function BasicInfoTab({ form }) {
  return (
    <FormSection title="Basic Information">
      <TextField name="name" form={form} />
      <TextField name="tagline" form={form} />
      <ArrayInput name="tags" form={form} />
    </FormSection>
  );
}
```

---

## 📁 Directory Structure

```
apps/web/src/
├── components/
│   ├── form/                  # Reusable form components
│   │   ├── array-input.tsx    # Generic array field with badges
│   │   ├── text-field.tsx     # Text input with label & error
│   │   ├── textarea-field.tsx # Textarea with label & error
│   │   ├── select-field.tsx   # Select/dropdown field
│   │   ├── checkbox-field.tsx # Checkbox with label
│   │   └── index.ts           # Barrel export
│   │
│   ├── agent-form/            # Agent-specific form components
│   │   ├── basic-info-tab.tsx      # Tab 1: Basic fields
│   │   ├── pricing-tab.tsx         # Tab 2: Pricing fields
│   │   ├── media-features-tab.tsx  # Tab 3: Media fields
│   │   ├── support-seo-tab.tsx     # Tab 4: Support fields
│   │   └── index.ts
│   │
│   ├── dashboard/             # Dashboard-specific components
│   │   ├── stats-card.tsx
│   │   ├── downloads-chart.tsx
│   │   └── performance-table.tsx
│   │
│   ├── ui/                    # ShadCN base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── ...
│   │
│   └── navigation.tsx         # Global nav
│
└── routes/
    └── dashboard/agents/
        └── new.tsx            # Route: uses agent-form components
```

---

## 🔨 Component Types

### 1. Presentational Components (Dumb)
**Purpose**: Display UI, receive props, no business logic.

**Example**: `TextField`, `Button`, `Card`

```tsx
// ✅ Good: Pure presentational
export function TextField({ label, value, onChange, error }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input value={value} onChange={onChange} />
      {error && <Error>{error}</Error>}
    </div>
  );
}
```

### 2. Container Components (Smart)
**Purpose**: Handle logic, manage state, pass data to presentational components.

**Example**: `AgentFormPage`, `DashboardPage`

```tsx
// ✅ Good: Handles logic, delegates rendering
export function AgentFormPage() {
  const form = useAgentForm();
  const mutation = useCreateAgent();
  
  const handleSubmit = (data) => {
    mutation.mutate(data);
  };
  
  return <AgentFormTabs form={form} onSubmit={handleSubmit} />;
}
```

### 3. Layout Components
**Purpose**: Structure pages, no business logic.

**Example**: `FormLayout`, `DashboardLayout`

```tsx
// ✅ Good: Just structure
export function FormLayout({ children }) {
  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <Navigation />
      <main className="max-w-6xl mx-auto">{children}</main>
    </div>
  );
}
```

---

## 📏 Component Size Guidelines

| Type | Max Lines | Max Props | Notes |
|------|-----------|-----------|-------|
| Presentational | 100 lines | 8 props | If larger, split into sub-components |
| Container | 200 lines | N/A | Extract logic into custom hooks |
| Layout | 50 lines | 3 props | Should be very simple |
| Route | 150 lines | N/A | Orchestration only, delegate to components |

**If you exceed these limits, refactor immediately.**

---

## ✅ Best Practices

### 1. Extract Reusable Components FIRST
**Before** writing any JSX, ask: "Will this pattern repeat?"

```tsx
// ❌ Bad: Repeating code
<div className="space-y-2">
  <Label>Name</Label>
  <Input value={name} onChange={setName} />
  {errors.name && <Error>{errors.name}</Error>}
</div>

<div className="space-y-2">
  <Label>Email</Label>
  <Input value={email} onChange={setEmail} />
  {errors.email && <Error>{errors.email}</Error>}
</div>

// ✅ Good: Extracted component
<TextField label="Name" value={name} onChange={setName} error={errors.name} />
<TextField label="Email" value={email} onChange={setEmail} error={errors.email} />
```

### 2. Use Composition Over Configuration
**Prefer** building complex UIs from simple components.

```tsx
// ❌ Bad: Over-configured single component
<MegaForm
  fields={40}
  tabs={4}
  validation={...}
  onSubmit={...}
  showPricing={true}
  showCompliance={true}
/>

// ✅ Good: Composed from simple parts
<FormTabs>
  <BasicInfoTab form={form} />
  <PricingTab form={form} />
  <ComplianceTab form={form} />
</FormTabs>
```

### 3. Co-locate Related Components
**Group** components by feature, not by type.

```
// ❌ Bad: Grouped by type
components/
  buttons/
    create-agent-button.tsx
    delete-agent-button.tsx
  forms/
    agent-form.tsx
  modals/
    agent-modal.tsx

// ✅ Good: Grouped by feature
components/
  agent/
    agent-form.tsx
    agent-create-button.tsx
    agent-delete-button.tsx
    agent-modal.tsx
```

### 4. Extract Custom Hooks for Logic
**Never** mix business logic with rendering logic.

```tsx
// ❌ Bad: Logic in component
function AgentForm() {
  const [tags, setTags] = useState([]);
  const handleAddTag = (tag) => {
    if (!tag.trim()) return;
    if (tags.includes(tag)) return;
    setTags([...tags, tag]);
  };
  return <div>...</div>;
}

// ✅ Good: Logic in custom hook
function useArrayField(initial = []) {
  const [items, setItems] = useState(initial);
  
  const add = (item) => {
    if (!item.trim() || items.includes(item)) return;
    setItems([...items, item]);
  };
  
  const remove = (item) => {
    setItems(items.filter(i => i !== item));
  };
  
  return { items, add, remove };
}

function AgentForm() {
  const tags = useArrayField();
  return <ArrayInput {...tags} />;
}
```

---

## 🚫 Anti-Patterns to Avoid

### 1. God Components
**Problem**: Single component doing everything.

**Example**: 500+ line form component with all fields, validation, and submission.

**Fix**: Split into tabs, extract field components, use custom hooks.

### 2. Prop Drilling Hell
**Problem**: Passing props through 5+ levels.

**Example**: `<App user={user}> → <Layout user={user}> → <Page user={user}> → ...`

**Fix**: Use Context, React Query, or state management.

### 3. Premature Abstraction
**Problem**: Creating generic components before understanding the pattern.

**Rule**: **Rule of 3** - Only abstract after seeing the same pattern 3 times.

### 4. Inline Everything
**Problem**: Defining components inside other components.

```tsx
// ❌ Bad: Component defined inline
function AgentForm() {
  const TextField = ({ label, value }) => ( // Re-created on every render!
    <div>...</div>
  );
  
  return <TextField label="Name" />;
}

// ✅ Good: Component defined outside
function TextField({ label, value }) {
  return <div>...</div>;
}

function AgentForm() {
  return <TextField label="Name" />;
}
```

---

## 🔄 Refactoring Checklist

Before committing large components, verify:

- [ ] Component is under size limit (see guidelines above)
- [ ] No repeated JSX patterns (extract to component)
- [ ] No business logic mixed with rendering (extract to hooks)
- [ ] Props are under limit (8 for presentational)
- [ ] Component has single responsibility
- [ ] File is in correct directory structure
- [ ] Component is exported from index.ts barrel file

---

## 📚 Examples

### Good: Modular Agent Form
```tsx
// apps/web/src/routes/dashboard/agents/new.tsx (100 lines)
export function CreateAgentPage() {
  const form = useAgentForm();
  return (
    <FormLayout>
      <AgentFormTabs form={form} />
    </FormLayout>
  );
}

// apps/web/src/components/agent-form/basic-info-tab.tsx (80 lines)
export function BasicInfoTab({ form }) {
  return (
    <TabsContent value="basic">
      <TextField name="name" form={form} required />
      <TextField name="tagline" form={form} required />
      <TextareaField name="description" form={form} required />
      <ArrayInput name="tags" form={form} maxItems={10} required />
    </TabsContent>
  );
}

// apps/web/src/components/form/array-input.tsx (90 lines)
export function ArrayInput({ name, form, maxItems, required }) {
  const { items, add, remove } = useArrayField(form, name);
  return (/* UI for array input */);
}
```

**Total**: 3 focused files vs 1 bloated 500-line file ✅

---

## 🎓 Learning Resources

- Component design: SOLID principles for React
- When to split: Rule of 3, Single Responsibility
- How to organize: Feature-based structure
- Custom hooks: Separate logic from UI

**Remember**: Code is read 10x more than it's written. Optimize for readability and maintainability, not just initial speed.
