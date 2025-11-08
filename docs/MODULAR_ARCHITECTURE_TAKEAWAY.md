# Modular Component Architecture - Key Takeaway

**Date:** November 6, 2025  
**Context:** Agent Form Enhancement Project

---

## 🎯 THE RULE

**NEVER create components exceeding 150 lines.**  
**ALWAYS extract reusable patterns into shared components.**

---

## ❌ What We Did Wrong (Initially)

Attempted to build a 40+ field form in a single 800-line component file:
- Hit token generation limits mid-edit
- Left broken JSX structures
- Impossible to review or maintain
- Merge conflicts guaranteed

---

## ✅ What We Should Do (Enforced Going Forward)

### 1. **Component Size Limits** (MANDATORY)
| Component Type | Max Lines | Action if Exceeded |
|----------------|-----------|-------------------|
| Route components | 150 lines | Extract tabs/sections |
| Presentational | 100 lines | Split into sub-components |
| Form fields | 80 lines | Use generic field components |

### 2. **Extract Reusable Components FIRST**

**Before** writing form JSX:
```tsx
// ❌ DON'T: Inline 40 field definitions
<form>
  <div><Label>Name</Label><Input.../></div>
  <div><Label>Email</Label><Input.../></div>
  // ... 38 more fields
</form>
```

**Instead**:
```tsx
// ✅ DO: Create reusable components
// Step 1: Create components/form/text-field.tsx (80 lines)
// Step 2: Create components/form/array-input.tsx (90 lines)
// Step 3: Use in route (120 lines total)

<form>
  <TextField name="name" label="Name" required />
  <TextField name="email" label="Email" type="email" required />
  <ArrayInput name="tags" label="Tags" maxItems={10} />
</form>
```

### 3. **Organize by Feature, Not Type**

```
❌ BAD:
components/
  inputs/
    text-input.tsx
    array-input.tsx
  forms/
    agent-form.tsx
    
✅ GOOD:
components/
  form/              # Generic reusable
    text-field.tsx
    array-input.tsx
  agent-form/        # Feature-specific
    basic-info-tab.tsx
    pricing-tab.tsx
```

### 4. **Use Tabs for Large Forms**

Forms with 10+ fields → Use tabs:
- Tab 1: Required fields (5-8 fields)
- Tab 2: Optional details (8-10 fields)
- Tab 3: Advanced settings (remaining)

**Benefits**:
- Each tab = separate component (~100 lines)
- Better UX (progressive disclosure)
- Easier to maintain

---

## 🔨 Enforcement Mechanisms

### Code Review Checklist
- [ ] No file exceeds 200 lines (hard limit)
- [ ] Repeated JSX patterns extracted to components
- [ ] Business logic in custom hooks, not components
- [ ] Components have single responsibility

### Pre-commit Hook (Recommended)
```bash
# Reject commits with files >200 lines
find src -name "*.tsx" -exec wc -l {} \; | awk '$1 > 200 {exit 1}'
```

### AI Agent Instructions
```markdown
Before generating code:
1. Estimate final line count
2. If >150 lines, STOP and plan modular structure
3. Create reusable components first
4. Then compose into route component
```

---

## 📊 Real Example: Agent Form

### Before (Attempted)
- Single file: `new.tsx` (800+ lines)
- Result: Token limit error, broken JSX, unusable

### After (Correct Approach)
```
components/form/
  text-field.tsx        (50 lines)
  textarea-field.tsx    (60 lines)
  array-input.tsx       (90 lines)
  
routes/dashboard/agents/
  new.tsx              (150 lines - orchestration)
  
Total: 350 lines across 4 focused files ✅
```

---

## 🎓 Key Lessons

1. **Plan before coding** - Sketch component tree first
2. **Extract early** - Don't wait until file is 300 lines
3. **Reuse aggressively** - DRY principle applies to UI too
4. **Token limits are real** - AI can't generate 800-line files
5. **Maintainability > Speed** - Modular code is faster long-term

---

## 📝 Documentation Requirement

**Every large feature must include**:
- Component architecture diagram
- File size breakdown
- Reusable components created
- Justification for any file >150 lines

---

**BOTTOM LINE**: If you're about to write a 300+ line component, STOP. Break it into 3 components of 100 lines each. Your future self (and the AI) will thank you.
