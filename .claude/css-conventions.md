# CSS Conventions

> **DRAFT** — this file was rewritten for **Tailwind v4** (`@theme`, no
> `tailwind.config.js`) and **design-system tokens generated from Figma**. The
> token names and the exact spacing scale are **not finalized**: they are
> enumerated and locked in during design-token generation (see issue #5).
> Wherever this file references a specific token or spacing key, treat it as a
> **placeholder** until that phase lands. The naming/BEM rules below are stable;
> the token vocabulary is not.

## Design Tokens & Tailwind v4

This project uses **Tailwind v4**. There is **no `tailwind.config.js`** — the
theme is declared in CSS via the `@theme` block, and design-system tokens are
generated from the Telco Design System Figma file into two parallel targets:

- **Tailwind `@theme` custom properties** — consumed as utility classes in JSX
  `className` (e.g. a `--color-*` token becomes `text-*` / `bg-*` utilities).
- **SCSS `$` variables** — consumed inside `.scss` files for values that can't
  be expressed as a utility.

```css
/* app.css — Tailwind v4 theme declaration (no JS config) */
@import "tailwindcss";

@theme {
    /* DS tokens generated from Figma land here as custom properties */
    --color-primary-700: #1a4fff;
    --color-surface: #f5f5f5;
    /* spacing keys are finalized in issue #5 — see the spacing rule below */
}
```

> **Token names are placeholders until issue #5.** The DS's published names are
> adopted verbatim, transformed deterministically (slash → namespaced
> kebab-case). Do not invent a synthetic token namespace.

## Block/Element Naming

### Block/element names do NOT contain dashes

```css
/* YES */
.navbar { }
.navbar_menuitem { }

/* NO */
.nav-bar { }
.navbar-menu-item { }
.navbar_menu-item { }
.navbar-menu_item { }
.navbar_menu_item { }
```

### Element classes contain block name + underscore (_)

```css
/* YES */
.navbar_menuitem { }

/* NO */
.menuitem { }
.navbarmenuitem { }
```

## State & Modifier Classes

### No prefixes for block, element, state or mod classes

```css
/* YES */
.navbar.selected { }

/* NO */
.b-navbar.s-selected { }
```

### Mod and state classes must be combined with block/element class

```css
/* YES */
.tab.selected { }

/* NO */
.selected { }
```

### Prefer child selector (>) over descendant selector for mods/states

```css
/* YES */
.section.card > .section_body { }

/* NO */
.section.card .section_body { }
```

### Mods before block/element, helpers and states after

```css
/* YES */
.primary.btn { }
.btn.pressed { }
```

```html
<!-- YES -->
<button class="primary btn">Click Me</button>
<button class="btn pressed">Click Me</button>
<button class="primary btn pressed">Click Me</button>
<button class="btn pad-xl pressed">Click Me</button>

<!-- NO -->
<button class="btn primary">Click Me</button>
<button class="pressed btn">Click Me</button>
```

### Mods must specify all states they override

```css
.btn.selected {
  background: yellow;
}

.primary.btn {
  background: red; /* overrides selected state */
}

.primary.btn.selected {
  background: lightred; /* explicit override for mod + state */
}
```

## Global Utility Classes

Utility classes describe a cross-cutting concern (a shadow effect, a focus style, a layout helper) rather than a UI component. They are **not BEM blocks** and are exempt from the no-dash block naming rule.

### Utility classes use `function-descriptor` naming (dashes allowed)

```css
/* YES — utility classes */
.flex-row { }
.size-l { }
.shadow-md { }
.custom-focus { }

/* NO — missing the functional prefix */
.row { }
.large { }
```

### How to tell a utility class from a BEM block

A utility class applies a single reusable visual trait and is not the root of a component tree. It has no elements (no `_` children) and no BEM modifiers. If a class has children like `.block_element`, it is a block and must follow the no-dash rule.

```scss
// ✅ Utility — single trait, no children, dashes OK
.shadow-md { box-shadow: var(--shadow-md) !important; }
.custom-focus:focus-visible { outline: ...; }

// ❌ Not a utility — has element children, must be no-dash block
.slidein-panel { ... }
.slidein-panel_header { ... }  // element child proves it's a block
```

## CSS Class Names in SCSS

No camelCase, PascalCase, dashes in block names, or meaningless names:

```scss
// ❌ WRONG
.locationName { }    // camelCase
.Textfield { }      // PascalCase
.status-bar { }     // dash in block name (only utility classes use prefix-dash)
.span3 { }          // meaningless — describes structure not purpose

// ✅ CORRECT
.locationname { }    // all lowercase, no separator
.searchtextfield { } // all lowercase, no separator
.statusbar { }       // all lowercase, no separator
.locationlabel { }   // descriptive name
```

## Forbidden Styling Patterns

### 1. Inline styles — NEVER use `style` or `styles` props

```tsx
// ❌ WRONG
<div style="color: red;">Content</div>
<div style={{ color: 'red', padding: '10px' }}>Content</div>
<Button styles={{ width: '100px' }} />

// ✅ CORRECT
<div className="text-error">Content</div>
<Button className="btn-fixed-width" />
```

**Exception:** Inline `bodyStyle` is allowed **only** for `backgroundImage` when the image URL must be resolved at runtime.

```tsx
// ✅ ALLOWED EXCEPTION - background image only
bodyStyle={{
    backgroundImage: `url("${Url.resolve('~/img/dot-grid.webp')}")`,
}}
```

### 2. Arbitrary Tailwind values — only when no standard class or token exists

```tsx
// ❌ WRONG - a standard Tailwind class or DS token exists for these values
rounded-[4px]     // Use the standard rounded utility (e.g. rounded-xs / rounded-sm)
text-[#1A4FFF]    // Use the DS color token utility (e.g. text-primary-700)
p-[16px]          // Use the spacing utility that maps to the DS step
bg-[#F5F5F5]      // Use the DS surface token utility (e.g. bg-surface)

// ✅ OK - no standard class or token maps to the exact value needed
w-[calc(100%-2rem)]  // calc expressions can't be standard classes
```

**Rule of thumb:** Before using an arbitrary value, check whether a standard Tailwind utility **or a generated DS token utility** already covers it. If yes, use that. Only fall back to bracket notation when nothing maps to the exact value needed.

### 3. Dead/unused CSS classes — NEVER keep rules not referenced in JSX

```scss
// ❌ WRONG - dead rules not used anywhere in the component's JSX
.container {
    display: flex;
}
.statusbar {
    gap: 5px;
}

// ✅ CORRECT - only rules that are actually referenced by className in JSX
.searchtextfield {
    min-height: var(--spacing-component-row);
    max-height: var(--spacing-component-row);
}
```

Before writing any SCSS rule, verify the class name is used in the component's JSX via `className`. If you're removing a class from JSX, also remove its SCSS rule.

### 4. Hardcoded raw values in SCSS — NEVER use raw `px` values or hex colors

```scss
// ❌ WRONG - raw values bypass the design system
.myblock {
    gap: 5px;
    padding: 10px;
    min-height: 48px;
    border: 1px solid #f1f2f3;
    background-color: #007bff;
    font-size: 18px;
}

// ✅ CORRECT - use generated DS tokens (SCSS $ variables or @theme custom properties)
.myblock {
    gap: $space-sm;                  // DS spacing token
    padding: $space-md;              // DS spacing token
    min-height: var(--spacing-component-row);
    border: 1px solid $color-border; // DS color token
    background-color: $color-primary-700;
    font-size: $font-size-lg;
}
```

Use the **generated DS tokens** for all sizing, spacing, color, and font-size
values — never raw `px` or hex. Tokens are available both as SCSS `$` variables
(inside `.scss`) and as `@theme` custom properties / utility classes (in JSX
`className`). The exact token names are finalized in issue #5.

### 5. Raw off-grid spacing values — NEVER write raw `px` values off the DS grid

The design system is built on a fixed spacing grid (the exact base step is
enumerated from Figma in issue #5). Raw values like `3px`, `5px`, `7px` written
directly in CSS/SCSS are forbidden. Use Tailwind utility classes or DS spacing
tokens instead.

```scss
// ❌ WRONG - raw px values in CSS/SCSS
.myblock {
    gap: 3px;
    padding-right: 5px;
    margin-top: 7px;
}

// ✅ CORRECT - use Tailwind utilities in className...
// (the generated spacing scale provides the on-grid steps)

// ✅ CORRECT - ...or DS spacing tokens for SCSS-only values
.myblock {
    gap: $space-sm;
    padding: $space-md;
}
```

If a design spec shows an on-grid value, use the matching spacing utility in
`className` — do not hardcode the `px` value in SCSS.

> **Spacing-key naming is deferred to issue #5.** A standing rule already
> applies: **no DS token may take a bare-numeric Tailwind spacing key** that
> shadows stock Tailwind spacing (e.g. do not map a DS `space/30` token to
> `--spacing-30`, because that would redefine Tailwind's `p-30`). Final spacing
> key names are decided against the full enumerated DS scale.

**Exception — border widths:** `border`, `border-width`, `outline-width` values like `1px` and `2px` are NOT required to be on the spacing grid. Borders are not spacing and 1–2px borders are standard design practice.

## SCSS Import Chain

SCSS files should **never** be imported directly in TSX files. Instead, create a chain of `index.scss` imports through parent folders:

```
some-section/
├── index.scss                    # Imports ./components/index.scss
├── index.tsx
└── components/
    ├── index.scss                # Imports ./editable-role-section/index.scss
    └── editable-role-section/
        ├── index.tsx             # NO scss import here!
        └── index.scss
```

**Rules:**

- **NEVER** import SCSS in TSX files: `import './index.scss'` ❌
- **NEVER** create an `index.scss` file if there are no styles to add — empty SCSS files must not exist
- Only add the `@import` to the parent `index.scss` once the child file actually has content
- Each folder with SCSS files should have an `index.scss`
- Parent `index.scss` imports child folder's `index.scss`
- The chain flows from parent to child through `@import` statements

## Example Component

```html
<header class="flex-row align-center">
  <ul class="navbar">
    <li class="primary navbar_item active">Home</li>
    <li class="navbar_item">Products</li>
    <li class="navbar_item disabled">Resources</li>
  </ul>
</header>
```
