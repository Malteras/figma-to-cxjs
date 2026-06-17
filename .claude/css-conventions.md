# CSS Conventions

> The **framework-level rules** here are validated against the sandbox stack:
> **Tailwind v4** (`@theme`, no `tailwind.config.js` — issue #11) and **CxJS v26**
> widget theming (`cx-theme-variables` — issue #12). The naming/BEM rules are
> stable.
>
> What is **not finalized** is the **token vocabulary**: the DS token names and
> the exact spacing scale are enumerated and locked in during design-token
> generation (issue #5). Wherever this file references a specific token or
> spacing key, treat it as a **placeholder** until that phase lands.

## Design Tokens & Tailwind v4

This project uses **Tailwind v4**. There is **no `tailwind.config.js`** — the
theme is declared in CSS via the `@theme` block, and design-system tokens are
generated from the Telco Design System Figma file into two parallel targets:

- **Tailwind `@theme` custom properties** — consumed as utility classes in JSX
  `className` (e.g. a `--color-*` token becomes `text-*` / `bg-*` utilities).
- **SCSS `$` variables** — consumed inside `.scss` files for values that can't
  be expressed as a utility.

CxJS **widgets** (`Button`, `TextField`, `Grid`, …) are styled by a third layer
— the `cx-theme-variables` CSS-variable theme — fed *from* these same DS tokens.
See [CxJS widget theming (v26)](#cxjs-widget-theming-v26).

Tailwind directives (`@import "tailwindcss"`, `@theme`, `@utility`, `@apply`)
live in the **CSS entry** (`src/tailwind.css`), **never inside SCSS** — Sass
pre-processes and mangles them before Tailwind ever sees them. See
[Tailwind v4 authoring rules](#tailwind-v4-authoring-rules) below.

```css
/* src/tailwind.css — Tailwind v4 theme declaration (no JS config) */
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

### `@theme` namespace → utility-family map

Every `--<namespace>-<key>` declared in `@theme` does two things: it emits a CSS
custom property on `:root` **and** generates the matching Tailwind utility
family. A custom property under a non-namespace prefix (e.g. `--my-thing`) emits
the variable but generates **no** utility — so DS tokens must be named under the
correct namespace to be usable as utilities.

| `@theme` namespace                 | Generated utilities                                                        |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `--color-*`                        | `bg-*`, `text-*`, `border-*`, `ring-*`, `fill-*`, `stroke-*`, `divide-*`, `outline-*` |
| `--spacing-*` (+ base `--spacing`) | `p-*`, `m-*`, `gap-*`, `w-*`, `h-*`, `size-*`, `inset-*`, `space-*`         |
| `--radius-*`                       | `rounded-*`                                                                |
| `--font-*`                         | `font-*` (font-family)                                                      |
| `--text-*`                         | `text-*` (font-size)                                                        |
| `--font-weight-*`                  | `font-*` (weight, e.g. `font-bold`)                                         |
| `--shadow-*`                       | `shadow-*`                                                                  |
| `--breakpoint-*`                   | responsive variants `sm:` `md:` `lg:`                                       |

When DS tokens are generated (issue #5): `--color-primary-700` → `bg-primary-700`
/ `text-primary-700`; `--radius-card` → `rounded-card`.

### Dynamic spacing scale

In v4 every numeric spacing utility (`p-30`, `m-17`, …) is generated **on demand**
from the single `--spacing` base via `calc(var(--spacing) * n)` — no definition
required. Defining a **named** `--spacing-30` token therefore *shadows* the
dynamic `p-30`/`m-30`. This is exactly why the standing rule (Forbidden Pattern
#5) forbids bare-numeric DS spacing keys.

## CxJS Widget Theming (v26)

Tailwind utilities and SCSS `$` variables only style **your own markup**. CxJS
**widgets** (`Button`, `TextField`, `Grid`, `Window`, …) render their own DOM
with their own CSS, which reads from a separate layer: the **`cx-theme-variables`**
CSS-variable theme shipped with CxJS v26. To make widgets match the design
system you drive that theme — **not** by piling utility classes or `!important`
overrides onto widget internals.

> **v25 → v26 shift.** CxJS v25 themed widgets by overriding SASS variables and
> recompiling. v26 compiles the widget CSS to emit `var(--cx-*)` references, so
> values resolve **at runtime** from CSS custom properties — appearance changes
> no longer need a rebuild. The old per-theme SASS packages (`cx-theme-frontend`,
> `cx-theme-material`, …) are superseded by `cx-theme-variables`.

### Applying the theme

`renderThemeVariables(preset)` (called once at app start, already wired in
`src/index.tsx`) injects the `--cx-*` / `--cx-theme-*` custom properties. A
preset is a plain object with camelCase keys that map to those variables;
**tweaks** are partial overrides spread on top:

```ts
import {
  renderThemeVariables, defaultPreset, roundingLarge, densityCompact, fontInter,
} from "cx-theme-variables";

renderThemeVariables({ ...defaultPreset, ...roundingLarge, ...densityCompact, ...fontInter });
```

- **Rounding:** `roundingNone | roundingSmall | roundingMedium | roundingLarge | roundingVeryLarge`
- **Density:** `densityMinimal | densityCondensed | densityCompact | densityNormal | densityComfortable | densitySpacious`
- **Font:** `fontSystem | fontInter | fontRoboto | fontOpenSans | fontPoppins | fontLato`

### The DS → `--cx-theme-*` bridge

Wire the design system into the widget theme by pointing the preset's semantic
keys at the DS `@theme` tokens (which are themselves CSS custom properties), so
the DS stays the single source of truth:

```ts
renderThemeVariables({
  ...defaultPreset,
  primaryColor:  "var(--color-primary-700)",  // → --cx-theme-primary-color
  surfaceColor:  "var(--color-surface)",       // → --cx-theme-surface-color
  borderColor:   "var(--color-border)",        // → --cx-theme-border-color
  borderRadius:  "var(--radius-md)",           // → --cx-theme-border-radius
  fontFamily:    "var(--font-sans)",           // → --cx-theme-font-family
  fontSize:      "var(--text-base)",           // → --cx-theme-font-size
});
```

> Token names above are **placeholders until issue #5**. The semantic preset keys
> (`primaryColor`, `accentColor`, `dangerColor`, `textColor`, `backgroundColor`,
> `surfaceColor`, `borderColor`, `borderRadius`, `fontFamily`, `fontSize`, …) are
> the bridge points; the full `--cx-*` list is in
> `node_modules/cx-theme-variables/src/ThemeVariables.ts`. When DS rounding or
> density matches a tweak, prefer the tweak (e.g. `roundingLarge`) over a raw value.

### Three token layers

One DS source feeds three consumers — keep them straight:

| Layer              | Source                                       | Consumed in                              | Example                                                            |
| ------------------ | -------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------ |
| Tailwind utilities | DS tokens in `@theme` (`src/tailwind.css`)   | JSX `className` on your own markup        | `class="bg-surface text-primary-700"`                              |
| SCSS `$` variables | DS `$` mirror                                | `.scss` rules for your own blocks         | `background: $color-surface;`                                      |
| CxJS widget theme  | `--cx-theme-*`, bridged from the DS `@theme` | CxJS widget internals (no `className`)    | `renderThemeVariables({ ...defaultPreset, primaryColor: "var(--color-primary-700)" })` |

### Modern-CSS baseline

`cx-theme-variables` presets use `color-mix(in srgb, …)` (hover/active state
blending) and `oklch(from …)` (automatic text-contrast). v26 theming assumes a
browser baseline that supports both.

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

**Prefer a Tailwind built-in first.** Many of these (`flex-row`, `shadow-md`, etc.)
already exist as Tailwind utilities — use those in `className`, don't redeclare
them. Only author a utility when none exists (e.g. `custom-focus`, `size-l`).

**Declare custom utilities with `@utility`, in `src/tailwind.css`.** Tailwind v4
dropped the v3 `@layer utilities { .foo {} }` pattern: a class declared that way
is no longer registered as a real utility (variants like `hover:`/`md:` won't
apply). Use the `@utility` directive instead, and never author utilities inside
SCSS:

```css
/* src/tailwind.css — custom utility, variants work */
@utility custom-focus {
    outline: 2px solid var(--color-primary-700);
    outline-offset: 2px;
}
```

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

## Tailwind v4 authoring rules

A few v4 mechanics that differ from v3 and are easy to get wrong:

### Directives live in CSS, not SCSS

`@import "tailwindcss"`, `@theme`, `@utility`, and `@apply` belong in the CSS
entry (`src/tailwind.css`). Tailwind v4 is itself the build tool (it handles
`@import`, nesting, prefixing) and is **not designed to run through a Sass
preprocessor** — Sass transforms these directives before Tailwind sees them, so
utilities silently fail to generate. SCSS files style CxJS widgets and component
internals using `$` variables or raw `var(--token)` — never `@apply`/`@theme`.

### Arbitrary-value syntax changes

```tsx
// bare CSS-variable shorthand: square brackets → parentheses
bg-[--brand]      // ❌ v3 syntax
bg-(--brand)      // ✅ v4

// commas inside bracketed values → underscores
grid-cols-[max-content,auto]   // ❌ v3
grid-cols-[max-content_auto]   // ✅ v4

// !important moved to a suffix
!flex             // ❌ v3
flex!             // ✅ v4
```

Plain bracketed arbitrary values (`top-[117px]`, `bg-[#1da1f2]`) are unchanged.

### Changed defaults

- **Border color** defaults to `currentColor` (was `gray-200`). A bare `border`
  inherits the text color — always pair it with an explicit color token utility.
- **Ring** defaults to `1px` `currentColor` (was `3px` blue). v3 `ring` ⇒ v4
  `ring-3`; specify width and a color token for focus rings.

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
rounded-[4px]     // 4px = rounded-sm in v4 (rounded-xs is 2px) — use the named utility
text-[#1A4FFF]    // Use the DS color token utility (e.g. text-primary-700)
p-[16px]          // Use the spacing utility that maps to the DS step
bg-[#F5F5F5]      // Use the DS surface token utility (e.g. bg-surface)

// ✅ OK - no standard class or token maps to the exact value needed
w-[calc(100%-2rem)]  // calc expressions can't be standard classes
```

> **v4 scale shift.** The `rounded` / `shadow` / `blur` families each dropped one
> notch and gained an `-xs` step: v3 `rounded-sm` → v4 `rounded-xs`, v3 `rounded`
> → v4 `rounded-sm` (same for `shadow`/`blur`). A bare `rounded`/`shadow` carried
> over from v3 now renders a *smaller* value. Always use the explicit step.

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

### Theme bootstrap (`cx-theme-variables`)

The CxJS widget theme is loaded **once**, at the SCSS entry (`src/index.scss`),
into the Tailwind `components` cascade layer — so Tailwind utilities (which land
in the later `utilities` layer) reliably win over widget defaults:

```scss
// src/index.scss
@use "sass:meta";

@layer components {
  @include meta.load-css("cx-theme-variables/src/index");
}
```

Inside the package the chain is **order-sensitive** and uses modern Sass modules
(`@use` / `@forward`) — variable/map configuration must run *before* the widget
CSS is generated:

1. `variables.scss` — forwards `cx/src/variables` with `var(--cx-*)` values
2. `maps.scss` — configures cx maps (`color-mix()` state styling lives here)
3. `functions.scss`
4. `cx/src/index` — generates widget CSS from the configured values
5. `overrides.scss`

App code never reproduces this chain — it `load-css`-es the package entry. If you
build a **custom** theme, preserve the ordering (config before `cx/src/index`).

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
