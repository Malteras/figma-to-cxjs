# Plain TypeScript: style, quality, non-patterns

**Read this before writing any `.ts` or `.tsx` file.** It is the layer under the CxJS
rules: `const` vs `let`, naming, loose equality, object shorthand, imports, what to do when
a file is renamed or deleted, when to extract a utility, when a comment is worth writing
(rarely), and the patterns that are
banned outright.

None of it is CxJS-specific. For the framework rules read [`jsx.md`](jsx.md) (markup),
[`bindings.md`](bindings.md) (store access), [`api.md`](api.md) (which package exports
what), [`controllers.md`](controllers.md) (controllers) and
[`structure.md`](structure.md) (where files go).

---

## TypeScript Conventions

### Variable Declarations: const vs let

- Use `const` for literal values (strings, numbers, arrays, objects) that are truly never reassigned — at any scope
- Use `let` for anything assigned from a computation, function call, await, parameter, or ternary
- `const preservedKeys = ['a', 'b']` inside a function is **correct** — it's a literal that never changes
- **Application code only.** This rule governs `src/`. Build tooling outside it — `tools/`,
  config files, test helpers — stays idiomatic JavaScript (`const` for anything not
  reassigned, `for (const item of items)`), because that is what a reader of a Node script
  expects and no linter here holds the house rule in place for those files

```tsx
// ✅ const - literal values that are never reassigned (any scope)
const TAB_OPTIONS = ['Tab1', 'Tab2', 'Tab3'];
const BASE_PATH = 'items';
export const $m = createModel<Model>();

function buildParams() {
    const preservedKeys = ['ringNumber', 'bucket'];  // ✅ literal array, never reassigned
    const config = { timeout: 5000, retries: 3 };   // ✅ literal object, never reassigned
}

// ✅ let - computed values, function calls, await, parameters
async function processData(items) {
    let result = items ?? [];              // let - computed from parameter
    let partner = items.find(...);        // let - function call result
    let data = await GET('/api/data');    // let - await result
    let name = a ? b : c;                // let - ternary
}

// ❌ WRONG - const for computed values
async function processData(items) {
    const partner = items.find();    // Should be let - function call
    const data = await fetch();      // Should be let - await result
    const name = a ? b : c;         // Should be let - ternary
}

// ❌ WRONG - using const in for...of / for...in loops
for (const item of items) { ... }   // Should be let - computed from iterable
for (const key in obj) { ... }      // Should be let - computed from object

// ✅ CORRECT - use let in loop variables
for (let item of items) { ... }
for (let key in obj) { ... }
```

### Naming Conventions: camelCase

All TypeScript identifiers — model interface properties, `let` variables, function parameters, and function names — **MUST use camelCase**. `const` literals (module-level constants) may use `SCREAMING_SNAKE_CASE`.

```tsx
// ❌ WRONG - all-lowercase or mixed non-camel names
interface Model {
    showrejectreasons: boolean; // all-lowercase — NOT camelCase
    rejectionreasons: string[]; // all-lowercase — NOT camelCase
}

let myvalue = 42; // not camelCase
let loadingstate = true; // not camelCase

// ✅ CORRECT - camelCase for model properties and let variables
interface Model {
    showRejectReasons: boolean;
    rejectionReasons: string[];
}

let myValue = 42;
let loadingState = true;

// ✅ CORRECT - SCREAMING_SNAKE_CASE is only for const literals
const BASE_URL = "/api/service";
const MAX_RETRIES = 3;
```

**This applies everywhere:**

- Interface and type properties
- `let` variable declarations (all scopes)
- Function and method names
- Function parameters

**Why this matters:** Non-camelCase identifiers are harder to read, inconsistent with TypeScript conventions, and easy to mistype (e.g., `showrejectreasons` vs `showRejectReasons`).

### Loose Equality (`==` vs `===`)

**`==` is acceptable when TypeScript already constrains both sides to the same type.** When a variable is typed as a string union (e.g., `'activities' | 'documents' | 'comments'`) and is compared to a string literal, `==` and `===` are equivalent — there is no type coercion possible. Do **not** flag or fix these.

```tsx
// $page.engineeringTab is typed as 'activities' | 'documents' | 'comments'

// ✅ OK — TypeScript prevents type mismatch; == and === are identical here
visible={expr($page.engineeringTab, (tab) => tab == 'comments')}
(r, s) => !r && s != Status.Completed   // s is a typed string enum value

// ✅ Also OK — === is equally fine, just not required
visible={expr($page.engineeringTab, (tab) => tab === 'comments')}
```

**Only flag `==` when the operands could realistically be of different types** — e.g., comparing a value that might be a number or a string, or using `== null` (intentional loose null/undefined check).

```tsx
// ✅ INTENTIONAL — == null catches both null and undefined
if (event?.[key] == null) { ... }

// ⚠️ WORTH FLAGGING — priority could be number or string, coercion risk
<div visible={priority == 1}>   // flag only if priority type is ambiguous
```

### ES6 Shorthand Properties

When an object property key and its value variable share the same name, **always use shorthand**. Flag and fix any redundant `key: key` pairs in object literals.

```tsx
// ❌ WRONG - redundant key: key pairs
await completeTask({
    taskId: taskId,
    comment: comment,
    reasons: reasons,
});

// ✅ CORRECT - shorthand
await completeTask({
    taskId,
    comment,
    reasons,
});
```

**Exception:** When a type cast is required on the value (e.g. `comment: comment as string`), shorthand is not possible — keep the explicit form.

### Removing or Renaming Files/Components

When removing or renaming a file, component, or type, **ALWAYS search for and update all references**:

1. **Search for imports** - Find all files importing the removed/renamed item
2. **Search for type usages** - Find all places the type is used in interfaces, function signatures, etc.
3. **Search for property usages** - Find all places properties of that type are accessed (e.g., `$page.removedProperty`)
4. **Update or remove** - Either update references to the new name, or remove dead code entirely

**Never leave broken imports or references to deleted files.**

**Verify imports resolve after every edit.** After any refactor, rename, or move, check that every `import { X } from 'path'` actually exports `X`. A stale import like `import { Message }` when the module only exports `MessageDto` is a build-breaking error. Do NOT trust that an import "looks right" — verify the export exists in the source module.

**Verify props exist on target components.** When passing props to a component, check that the component's interface actually declares that prop. A prop like `role={$m.senderRole}` passed to a component that doesn't have `role` in its props interface is a TypeScript error. After any refactor, verify every JSX prop against the target component's type definition — especially when the component was recently refactored and may have dropped or renamed props.

### Import Conventions

**Scope: our own files under `src/`.** This rule is about not importing our `Foo`
through some barrel file when `foo/index.tsx` is where it is written. It does **not**
apply to the `cx` package, whose entry points (`cx/ui`, `cx/widgets`, `cx/data`) are
barrels by design — for those, follow the
[Import Map](api.md#import-map--which-subpackage-exports-what) and the 18-shared-names rule
under it.

- **ALWAYS** import directly from the source file where the component/function is created and exported
- **NEVER** import through intermediate re-export files

```tsx
// Given: ComponentC is defined in FileC.tsx

// ❌ WRONG - importing through an intermediate file
// FileB re-exports ComponentC, FileA imports from FileB
import { ComponentC } from "./FileB"; // FileB just re-exports from FileC

// ✅ CORRECT - import directly from source
import { ComponentC } from "./FileC"; // FileC is where ComponentC is defined
```

**Why this matters:**

- Direct imports make dependencies explicit and traceable
- Easier to find where components are defined
- Avoids confusion when intermediate files are renamed or removed
- Prevents circular dependency issues

**Exception:** Controller factory files (`Controller.ts`) use `export default (resolve) => class extends Controller { ... }`. The importing file names the default import freely (e.g., `import getController from './Controller'`). This is an accepted pattern — do not flag it as needing a named export.

### No `import type` — Always Use Regular Imports

- **NEVER** use `import type { ... }` — always use regular `import { ... }`
- TypeScript's `--isolatedModules` and bundler-based compilation handle type erasure automatically
- `import type` adds visual noise and creates inconsistency without providing practical benefit in this project

```tsx
// ❌ WRONG - import type
import type { Item } from "./model";
import type { Phase } from "./model";

// ✅ CORRECT - regular import
import { Item } from "./model";
import { Phase } from "./model";
```

---

## Code Quality

### Repeating Patterns: Utility Extraction Candidates

When refactoring or reviewing code, **actively search for repeating inline patterns** across the codebase that should be extracted into shared utilities. If the same logic appears in 2+ files, it's a candidate for a shared `util/` folder.

**How to check:** After identifying an inline pattern in a file, `grep` for it across the codebase. If it repeats, propose extracting it to a shared utility.

**What to look for:**

- Identical template literal constructions (sort strings, URL builders, format strings)
- Repeated plural ternaries (`count > 1 ? 'items' : 'item'`)
- Repeated permission + condition checks
- Repeated filter/map/find patterns with the same predicate logic
- Duplicated null-guard + fallback patterns

**Where to put them:**

- Cross-cutting utilities → a shared `util/` folder
- Feature-specific helpers → a `util.ts` colocated with the feature folder

### Comments: Only Where the Code Departs From the Design

**No JSDoc by default.** Write a comment only when the code deliberately departs from the
Figma design, or does something a reader would otherwise "fix" — a cx workaround, a default
that looks removable but is load-bearing. One or two lines, saying what and why. No essays,
no section headings inside comments, no `@param` lists, no restating what the code says.

Why: the code here is written and regenerated by Claude. A comment describing what a
component *is* costs reading time and goes stale on the next regeneration. The comment that
still pays is the one marking a deliberate difference from Figma — without it, the next pass
from the design "fixes" the code back to the design.

```tsx
// ✅ A departure from the design, with the reason — the next regeneration needs this
// Read-only on purpose: the name is the device page's URL, renaming breaks links.
<TextField label="Device Name" value={$devices.edit.title} readOnly />

// ✅ A cx workaround a reader would otherwise "clean up"
// cx types `itemPadding` as string but reads `false` as "no padding"; the cast bridges it.
<Menu itemPadding={false as unknown as string} />

// ❌ Describes what the thing is, with headings — the code already says this
/**
 * **Edit device** — the dialog the pencil on a row opens.
 *
 * ## The name is shown and cannot be changed
 * ...
 */
```

---

## Non-Patterns

### Inline Dynamic Import for Types (`import('...').Type`)

**NEVER** use inline dynamic `import()` expressions to reference types inside JSX or function signatures. This is a TypeScript syntax hack that exists only to avoid adding a proper import at the top of the file.

```tsx
// ❌ WRONG - inline dynamic import to avoid adding a real import
onCreateFilter={(query: string) => {
    return (r: import('./model').AuditTrailEntry) => predicate(r.userName);
}}

// ✅ CORRECT - import at the top of the file
import { AuditTrailEntry } from './model';

onCreateFilter={(query: string) => {
    return (r: AuditTrailEntry) => predicate(r.userName);
}}
```

**Why this is forbidden:** It hides the dependency, bypasses the import chain, and is unreadable at a glance. Always add the import at the top.
