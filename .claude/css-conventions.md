# CSS Conventions

> **🛑 READ THIS FILE FIRST — IT IS THE SINGLE SOURCE OF TRUTH FOR CSS CLASS NAMING.**
> Before you write, rename, or review ANY class (block, element, mod, or state), read
> the [**Block/Element Naming**](#blockelement-naming) and
> [**State & Modifier Classes**](#state--modifier-classes) sections below and apply them
> **exactly**. There is **no "your own"/"project" naming scheme** — do not invent one,
> do not reason from BEM habits or other projects. This file is the only authority.
>
> **Mistakes that have happened and MUST NOT recur:**
> 1. **BEM `--` modifiers** (`.card--subtle`, `.section--collapsed`). WRONG. This
>    project uses **no dashes** in names: a **mod** is a separate class **before** the
>    block (`.subtle.card`), a **state** is a separate class **after** it
>    (`.section.collapsed`). See [State & Modifier Classes](#state--modifier-classes).
> 2. **A hand-written className where a cx MOD belongs.** When the element is a cx
>    **widget** (`.cxb-*`), a DS variant is a real widget **mod**: add it to
>    `$cx-<widget>-mods` and pass **`mod="<name>"`** (→ `.cxb-<widget>.cxm-<name>`) —
>    NEVER a `.myclass` override on the widget (mapping doc §3/§5). Only **kind-3
>    catalog blocks** (a plain `<div>`, no cx widget behind it) use the BEM mod
>    classes above (`.subtle.card`).
> 3. **Inventing naming authority** ("my project-BEM territory"). It does not exist.
>    If this file does not cover a case, ASK — do not improvise a convention.

> The **framework-level rules** here are validated against the sandbox stack:
> **Tailwind v4** (`@theme`, no `tailwind.config.js` — issue #11) and **CxJS v26**
> widget theming (`cx-theme-variables` — issue #12). The naming/BEM rules are
> stable.
>
> The **token vocabulary** is now generated from the Telco Design System Figma
> file (issue #5): the real tokens live in `src/tailwind.css` (`@theme`) and
> `src/_tokens.scss` (SCSS `$` mirror). The examples below reference real DS
> token names. Note the DS has **light + dark modes** (light is the default;
> dark re-declares the color vars), and a few DS names contain **typos that are
> reproduced verbatim** (`warrning`, `background-sublte`, `backgorund-hover`).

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
    /* DS tokens generated from Figma as custom properties (light mode) */
    --color-accent-background: #51515c;
    --color-surface-background: #f7f7f8;
    --color-danger-background: #df2d2d;
    --radius-sm: 10px;
    --text-lg: 16px;
    /* no --spacing-* tokens: the DS scale is Tailwind's stock 4px grid */
}
```

> **DS published names are adopted verbatim**, transformed deterministically
> (slash → namespaced kebab-case, e.g. `accent/background` →
> `--color-accent-background`). Do not invent a synthetic namespace, and do not
> "fix" DS typos — reproduce them (`warrning`, `background-sublte`).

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

Real DS examples: `--color-accent-background` → `bg-accent-background` /
`text-accent-background`; `--color-danger-border` → `border-danger-border`;
`--radius-sm` → `rounded-sm`; `--text-lg` → `text-lg`; `--font-base` → `font-base`.

### Dynamic spacing scale

In v4 every numeric spacing utility (`p-30`, `m-17`, …) is generated **on demand**
from the single `--spacing` base via `calc(var(--spacing) * n)` — no definition
required. Defining a **named** `--spacing-30` token therefore *shadows* the
dynamic `p-30`/`m-30`. This is exactly why the standing rule (Forbidden Pattern
#5) forbids bare-numeric DS spacing keys.

**Outcome for the Telco DS (issue #5):** the DS spacing scale
(`space/00`–`space/80` = 1/2/4/6/8/12/16/20/24/32/40px) is *exactly* Tailwind's
stock 4px grid, so **no `--spacing-*` tokens are defined at all** — use stock
utilities directly (`p-px`=1, `p-0.5`=2, `p-1`=4, `p-1.5`=6, `p-2`=8, `p-3`=12,
`p-4`=16, `p-5`=20, `p-6`=24, `p-8`=32, `p-10`=40). SCSS-only rules that need a
raw value use the `$space-*` literals in `src/_tokens.scss`.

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
// src/index.tsx — the live DS → cx-theme bridge (mirrors the DS CxTheme collection)
renderThemeVariables({
  ...defaultPreset,
  primaryColor:    "var(--color-accent-background)",  // → --cx-theme-primary-color
  dangerColor:     "var(--color-danger-background)",  // → --cx-theme-danger-color
  surfaceColor:    "var(--color-surface-background)", // → --cx-theme-surface-color
  borderColor:     "var(--color-global-border)",      // → --cx-theme-border-color
  borderRadius:    "var(--radius-sm)",                // → --cx-theme-border-radius
  fontFamily:      "var(--font-base)",                // → --cx-theme-font-family
  fontSize:        "var(--text-md)",                  // → --cx-theme-font-size
});
```

> The semantic preset keys (`primaryColor`, `accentColor`, `dangerColor`,
> `warningColor`, `successColor`, `textColor`, `backgroundColor`, `surfaceColor`,
> `borderColor`, `borderRadius`, `fontFamily`, `fontSize`, …) are the bridge
> points; the full `--cx-*` list is in
> `node_modules/cx-theme-variables/src/ThemeVariables.ts`. Pointing each at a DS
> `var(--color-*)`/`var(--radius-*)` token keeps the DS the single source of
> truth and inherits light/dark mode automatically. The DS radii (8/10/16px)
> don't match the rounding tweaks (0/3/5/8/12px), so bridge `borderRadius` to a
> raw `var(--radius-*)` rather than a tweak.

### Theming priority ladder — vars → map merge → raw CSS (HARD RULE)

When a widget needs to match the DS, reconcile it in **this order** and stop at the
first rung that reaches the slot. Do **not** jump straight to custom CSS.

**1. Does an existing cx theme variable already cover this slot? → map it, don't write CSS.**
Before writing ANY custom rule for a widget's colour/size/radius, check whether
`cx-theme-variables` already exposes a key for it — grep
`node_modules/cx-theme-variables/src/presets/default.ts` and `ThemeVariables.ts`,
and the emitted `--cx-<widget>-*` vars in the compiled CSS. If one exists, point it
at the DS token in the **`themePreset`** (`src/index.tsx`), exactly like
`primaryColor`/`dangerColor`. This is the single-source, mode-reactive path; it needs
zero custom CSS.
> _Worked example — Slider._ The track/fill/handle rendered grey because
> `sliderAxisColor`/`sliderRangeColor`/`sliderHandleColor` default to
> `--cx-theme-primary-color` (the accent). The fix was **not** raw
> `.cxe-slider-axis { background-color: … }` overrides — it was mapping those four
> preset keys to the DS `positive/*` + `strong/background-active` tokens in
> `themePreset`. The generated Slider CSS reads the vars; the overrides layer's
> focus/active handle rules resolve for free.

**2. No theme var, but there's a cx SCSS state-style map slot? → `cx-deep-map-merge`.**
State-driven look (`default`/`hover`/`focus`/`active`/`disabled`) that a map key can
carry goes in `src/theme/maps/<widget>.scss` via `cx-deep-map-merge` into the widget's
`$cx-<widget>-*` map (§ map-merge below). **`maps/*.scss` files contain ONLY map
merges — never a raw selector.**

**3. No var and no reachable map slot? → raw CSS in `theme/overrides/<widget>.scss` (last resort).**
Some deltas can't go through a map: a **shared** map (a merge would leak to sibling
widgets — e.g. `$cx-std-field-state-style-map` is shared by TextField/LookupField/
NumberField/…, so a Select-only focus fill must be a `.cxb-lookupfield`-scoped rule),
a **track/element/child-glyph with no map slot** (the switch track colour is a mixin
arg; the checkbox indeterminate `rect` is a child glyph), or a `:has()`/`backdrop-filter`
rule. These live in `src/theme/overrides/<widget>.scss`, `@use`d LAST in
`src/theme/index.scss` (after `cx/src/index`) so they win the cascade. Each raw rule
must justify — in a comment — why rungs 1 and 2 can't reach it. Values stay DS tokens
(`var(--color-*)`), never raw hex.

> **Folder contract.** `theme/maps/` = cx map merges only. `theme/overrides/` = the
> raw CSS that no map can carry. If you're about to type a `.cxb-*`/`.cxe-*` selector
> in a `maps/` file, it belongs in `overrides/` instead.

### Three token layers

One DS source feeds three consumers — keep them straight:

| Layer              | Source                                       | Consumed in                              | Example                                                            |
| ------------------ | -------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------ |
| Tailwind utilities | DS tokens in `@theme` (`src/tailwind.css`)   | JSX `className` on your own markup        | `class="bg-surface-background text-global-text"`                   |
| SCSS `$` variables | DS `$` mirror (`src/_tokens.scss`)           | `.scss` rules for your own blocks         | `background: $color-surface-background;`                           |
| CxJS widget theme  | `--cx-theme-*`, bridged from the DS `@theme` | CxJS widget internals (no `className`)    | `renderThemeVariables({ ...defaultPreset, primaryColor: "var(--color-accent-background)" })` |

### Modern-CSS baseline

`cx-theme-variables` presets use `color-mix(in srgb, …)` (hover/active state
blending) and `oklch(from …)` (automatic text-contrast). v26 theming assumes a
browser baseline that supports both.

## Styling from a Figma Layout Frame

> The component-mapping side of the frame-in → CxJS-out workflow lives in
> [`figma-to-cxjs-mapping.md`](figma-to-cxjs-mapping.md) (which Figma node becomes
> which widget/component).
> This section covers the **CSS/token** side: how a frame's bound values become
> styles. Layout frames keep DS variables **bound**, so `get_variable_defs`
> returns DS **token names** — styling is a lookup, not a guess.

### Binding → token lookup

A frame property bound to a DS variable resolves through the three layers:
DS token name → our generated token → Tailwind utility (`className`, preferred) or
`$` var (SCSS-only). E.g. `global/text` → `text-global-text`; `radius/sm` →
`rounded-sm`; `space/20` (8px) → `p-2` (stock 4px grid — **never** a `space-20`
class; see Forbidden #5). A `cx-*`-prefixed binding (`cx-button/*`) belongs to the
widget theme — it's applied globally, **never** hand-applied on an instance.

### 🛑 The surface ladder — background tokens are DEPTH, not a palette (HARD RULE)

Never pick a background token by eye. The DS defines **four nesting levels**, and the
right one is determined by what a thing sits *on top of*, verified against the DS
"App Layout" frame (`662:2918`) and the "Semantic Colors" frame (`1267:2345`):

| level | token / utility | what sits here |
| --- | --- | --- |
| 1 canvas | `canvas/background` → `bg-canvas-background` | the page; anything with **no fill of its own** |
| 2 surface | `surface/background` → `bg-surface-background` | the main content pane |
| 3 subtle | `subtle/background` → `bg-subtle-background` | cards, `Section`, demo boxes |
| 4 overlay | `overlay/background` → `bg-overlay-background` | floating layers (Window, Dropdown) |

- **A card ON a surface is `subtle`, not `surface`.** Filling a box with the same
  token as its parent is the most common version of this mistake — it renders as an
  invisible box held together by its border.
- **`overlay/background` is translucent** (`#fcfcfd` @ 87.5% light, `#1b1c1d` @ 90%
  dark) and pairs with the `elevation/50` backdrop-blur
  (`--elevation-50-background-blur`, 14px). **Never flatten it to an opaque hex** — the
  alpha is the scrim.
- **`strong/background` is NOT a level.** It is the interactive-control fill (buttons,
  inputs, rows). It coincides with `subtle` in light (`#fafafa`) and diverges in dark
  (`#fcfcfd09`, translucent). Never substitute one for the other on light-mode hex
  equality.

### 🛑 The elevation ladder — shadow separates same-level surfaces (HARD RULE)

Two things on the **same** level are told apart by elevation, never by inventing a
second fill or adding a divider border. The DS proves it: `Main` and `Main Header` in
the App Layout are both `surface/background`; only `elevation/10` vs `/20` separates
them.

`--shadow-indent` (recessed) → `--shadow-10` (inset 1px highlight **only**, no drop) →
`--shadow-20` → `--shadow-30` (standard Button) → `--shadow-40` (floating button) →
`--shadow-50` (overlays, + backdrop-blur). Every rung stacks the same
`elevation/highlight` inset 1px top edge; the `-drop` variants exist for surfaces whose
DS effect is DROP_SHADOW-only.

Before writing a `border-bottom` to separate a header from its body, check whether the
DS is using elevation there instead.

### Surface-level inventory — which component sits on which level

Every fill we ship, grouped by rung. **Check this before styling anything new**: if a
similar component is already on a level, match it rather than re-deciding.

**1 · canvas** — `canvas/background` `#e6e6e7` / dark `#050505`

| where | note |
| --- | --- |
| App Layout root | the page itself |
| App Layout `Aside` | **no fill declared** — canvas shows through; this is the level, not an omission |
| `UserMenu` (the sidebar profile row) | **no fill declared** either — it sits in the Aside, so the canvas shows through it at rest |
| Slider track (`--cx-slider-axis-color`) | the groove reads as "cut into the page" |

Its two interaction shades are **opaque** and are used as row fills, not as page
backgrounds: `canvas/backgorund-hover` (DS typo preserved) on Nav Item hover and
`UserMenu` hover; `canvas/background-active` on Nav Item active + focus, on Menu Item
active, and on `UserMenu` pressed.

**2 · surface** — `surface/background` `#f7f7f8` / dark `#0f0f10`

| where | note |
| --- | --- |
| App Layout `Main` pane | + top-only `radius/md` + `elevation/10` |
| App Layout `Main Header` | same fill as the pane — separated only by `elevation/20` |
| Calendar body + header | `--cx-calendar-background-color` / `-header-` |
| DateTimePicker | `--cx-datetimepicker-background-color` |
| MonthPicker | `--cx-monthpicker-background-color` |

Also used as the **gap colour inside focus rings** (`0 0 0 1px surface, 0 0 0 2px
accent`) so the ring tracks light/dark — the DS specs a raw `#FFFFFF` there; flagged.

**3 · subtle** — `subtle/background` `#fafafa` / dark `#111213`

| where | note |
| --- | --- |
| `Section` | `--cx-section-background-color` — the canonical card |
| LookupField multiselect tag chip | + `radius/xs` + `--shadow-30`, no solid border |
| Slider handle border | the handle's own 1px rim |

**4 · overlay** — `overlay/background` `#fcfcfddf` (87.5%) / dark `#1b1c1de5` (90%)

| where | note |
| --- | --- |
| `Window` | `--cx-window-background-color`; header has **no** separate fill |
| `Dropdown` | via the map merge, + `radius/md` |
| App Layout `Navigation dropdown` | the floating nav panel — inherits the `Dropdown` surface untouched; it adds only its width. **Do not restate the fill on the panel**: an opaque hex there is what kills the see-through |
| `Spotlight Modal` | the search panel — inherits the `Window` surface untouched; it adds only its box, its search row and its results region. Its search row and its results region are **fill-less at rest**: they sit ON the overlay, they are not a level below it, and a second resting fill there would flatten the see-through. The one fill in the panel is the search row's `strong/background` on hover — the interactive-control tint, not a level |
| Checkbox check mark | `--cx-checkbox-checked-color` — the tick, over the checked fill |
| Switch handle | fill **and** border, so it reads as one disc |

Two members of the overlay *family* that are NOT this token:
- **Toast** → `overlay/background-inverse` (`#141415ba` / dark `#fcfdfde6`) — it inverts.
- **Tooltip** → a **fixed opaque `#343638` in both modes**. Confirmed on the node; it is
  deliberately not mode-adaptive. Do not "fix" it to an overlay token.

**Not a level · `strong/*`** — the interactive-control fill. Light `#fafafa` (identical
to `subtle`, which is why it gets mistaken for one); dark `#fcfcfd09`, a translucent
tint. Used by: Button (base `-alt`, neutral idle `strong/background`, hover/active
shades), Input hover + focus fill, Accordion header, Breadcrumbs floating button + inner
hover, Split Button card, Tab active, Pagination, Tag, StatusIcon, Timeline badges, Grid
rows, List rows, Menu item hover, Calendar / MonthPicker / DateTimePicker selection,
Card `neutral` mod (`-alt`), Tabbar track (`-indent`), Input tag (`-indent`),
Notifications bell (hover + active only — it rests fill-less on the `hollow` mod), the
Spotlight search button (neutral idle `strong/background`, like any other plain Button —
it is one).

**Not a level · the Notifications unread dot** — a flat `danger/background` circle. A
semantic accent painted ON a surface, not a rung of the ladder; nothing nests inside it.

### Elevation inventory — which component sits on which rung

| rung | token | who uses it |
| --- | --- | --- |
| indent | `--shadow-indent` | recessed wells (inset 1px, no drop) |
| 10 | `--shadow-10` | App Layout `Main` pane — inset highlight **only**, casts nothing |
| 20 | `--shadow-20` | App Layout `Main Header` |
| 30 | `--shadow-30` | Button (neutral idle) — including the Spotlight search button, Input hover/focus, LookupField + its tag chip, `Section`, Tab active, Wizard step badge |
| 40 | `--shadow-40` | Button hover (Spotlight included), Breadcrumbs floating button, Split Button card, App Layout collapsed header toggle (same DS Floating Button card) |
| 50 | `--shadow-50` | Window, Dropdown (+ backdrop-blur) — including the App Layout floating navigation panel and the `Spotlight Modal` search panel, both of which take the rung from the shared surface rather than restating it |

**Also deliberately on NO rung:** `UserMenu`, the sidebar profile row — and for the same
reason as the Nav Item rows it sits under. The DS gives it no shadow in any of its three
states; it is a row on the canvas, and the only thing that changes when you touch it is
the fill.

**Deliberately on NO rung:** the Notifications bell. The DS draws it with no fill, no
border and no shadow (it is the Subtle styling we ship as `hollow`), and its unread dot
is a flat circle. Neither gets a shadow to "lift" it — the header strip already carries
`elevation/20`, and a second shadow inside it would read as a third level that the node
does not have.

**Two neighbours, two different answers — and both are right.** The Spotlight search
button sits in that same header strip, immediately beside the bell, and it *does* carry
`elevation/30`. That is not an inconsistency to normalise away: the DS draws the bell as
Subtle (no fill, no border, no shadow) and the Spotlight as Neutral (fill + shadow), so
the shadow is not decoration on the header — it is what tells the two controls apart.
Read the rung off the node's own variant, not off what its neighbour does.

**`-drop` variants** (`--shadow-30-drop` / `-40-drop` / `-50-drop`) are the same drop
shadow **without** the 1px inset highlight. Reach for them when the element already has
its own 1px rim, or the DS effect is DROP_SHADOW-only — otherwise the highlight stacks a
second near-white ring inside the border. Current users: Slider handle (30/40-drop, it
has a `subtle` border), Tooltip and Toast (50-drop, the DS effect has no inner
highlight).

**`elevation/50` also carries a 14px BACKGROUND_BLUR** (`--elevation-50-background-blur`)
that `box-shadow` cannot express. Overlay surfaces need it applied separately as
`backdrop-filter`.

### Layout comes from auto-layout, never from coordinates

Reproduce layout from Figma **auto-layout** → flex/grid + bound `space/*` tokens
(direction, gap, padding, align — as returned by `get_design_context`). The
absolute `x/y/width/height` from `get_metadata` is for understanding **structure
only** — **never** emit it as positions or hardcoded widths.

```tsx
// ❌ WRONG — pixel-copy from metadata coordinates (off-grid, non-token, brittle)
<div class="absolute left-[300px] top-0 w-[226.5px]">…</div>

// ✅ CORRECT — flow layout from auto-layout, gaps/padding via space tokens
<div class="flex gap-2 p-3">…</div>   // gap-2 = space/20 (8px), p-3 = space/30 (12px)
```

Proportional widths (e.g. the `226.5px` table columns) → Grid column config /
flex-grow, never `w-[226.5px]`. Use absolute positioning **only** for a genuinely
floating DS node.

### 🛑 A hardcoded size must be a NUMBER A PERSON WOULD CHOOSE (HARD RULE)

When no token covers a size and a literal is unavoidable (see the escape hatch above),
that literal has to look like a decision someone made — not like the output of a
division. **The literal exists so the next reader recognises the value on the node.** A
number they can't recognise has stopped doing its job, and the fake precision it carries
is worth less than the readability it costs.

The bar, in order:

1. **A round px value** — `300px`, `200px`, `48px`. Best case; say what you mean.
2. **A rem value with at most TWO decimal places** — `18.75rem`, `12.5rem`, `1.25rem`.
   Anything longer is a converted px value that didn't survive the conversion.
3. **Nothing else.** If the honest value can't be written either way, it is off-grid or
   mis-drawn: **round it to the nearest sensible number and report the difference to the
   designer.** Never ship the long form to preserve a pixel nobody can see.

```scss
// ❌ WRONG — 299 ÷ 16. Precise to five decimals, recognisable to nobody.
width: 18.6875rem;

// ❌ WRONG — same problem, and it hides that the DS value was odd in the first place.
width: 18.69rem;

// ✅ CORRECT — snapped to a number a person would pick, with the truth in the comment.
// 300 — the DS frame is 299: unbound, and off the 4px grid. Snapped, 1px reported.
width: 18.75rem;
```

**This does NOT license snapping colours, or snapping a value that IS clean.** The
sidebar's 200px stays exact as `12.5rem`, because 200 written that way still reads as
200. The rule bites only where exact fidelity produces an unreadable number — and there,
readability wins and the deviation goes to the designer, never silently into the
stylesheet.

### Typography: one bundled `@utility` per DS text style

DS **text styles** are composite bundles (family + size + weight + line-height,
e.g. `text/body/md`). Author **one Tailwind `@utility` per text style** in
`tailwind.css`, named after the DS style — mirroring the DS contract, keeping call
sites clean, and localizing change. The atomic utilities stay available for one-offs.

```css
/* src/tailwind.css — one @utility per DS text style */
@utility text-body-md {
    font-family: var(--font-base);
    font-size: var(--text-md);
    font-weight: var(--font-weight-regular);
    line-height: var(--leading-md);
}
```

```tsx
// ✅ CORRECT — call site references the bundled style
<span class="text-body-md">…</span>

// ❌ AVOID — re-decomposing the bundle at every call site
<span class="font-base text-md font-weight-regular leading-md">…</span>
```

### Missing tokens — generate or report, split by mode-dependence

A frame may bind a DS token absent from our layers. A frame carries only **one
mode's** value, so the policy splits:

- **Mode-independent** (spacing / radius / type / border / font-weight) →
  **auto-generate** into `tailwind.css` + `_tokens.scss` from the frame value,
  following the naming transform (slash → namespaced kebab-case). Proceed.
- **Mode-dependent** (color / shadow) → the frame can't supply the dark value.
  **Never fabricate it** or reuse the light value for dark (breaks dark mode —
  see token-migration issue 7.1). First try to source the dark value **from the
  layout design** (a dark-mode frame, or the same frame re-inspected with the page
  switched to dark). Only if unavailable → **stop and report** as needing a DS
  reconciliation pass.

### Icon color is token-driven (`currentColor`)

Icons render through the CxJS `Icon` widget (see `cxjs/conventions.md`), authored
to inherit `currentColor` so a token text-color utility drives them. **Never** bake
a hex into an icon or hand-write inline `<svg>` with a fixed `fill`.

```tsx
// ✅ CORRECT — icon inherits color from the token text utility on the parent
<span class="text-global-text-subtle"><Icon name="search" /></span>
```

## Utilities vs Component Classes — Escape Hatch, Not Count

The two style homes — Tailwind utilities in JSX `class`/`className` and BEM rules
in `.scss` — do **not** split by how many utilities a rule would add up to. A count
threshold ("switch to a class once you'd write 6+ utilities") is the **wrong** test.

They also do **not** split by "anything dynamic must be SCSS." Tailwind v4 is far
more capable than static layout — the following are all expressible **cleanly** as
utilities/variants, and none of them, on its own, forces a SCSS block:

- **Reactive state** — toggle a utility through the cx `class` map
  (`class={{ "bg-strong-background": $local.expanded }}`), or toggle one marker
  (`class={{ expanded: $local.expanded }}`) that children read via a (named) group:
  `group/accordionitem` on the parent, `group-[.expanded]/accordionitem:rotate-180`
  on a descendant.
- **Pseudo-classes** — `hover:`, `focus-visible:`, `active:`, … are first-class
  variants.
- **Descendant / sibling relationships** — `group`/`peer`, their `*-hover:` /
  `*-checked:` forms, named groups, and arbitrary `group-[.foo]:` selectors.
- **Motion tokens** — the custom-property shorthand `duration-(--duration-base)`
  / `ease-(--easing-standard)` points utilities straight at the DS motion vars.

See `src/components/accordion-tailwind/` — the whole accordion (open state, chevron
rotation, focus ring, motion) is built with **zero SCSS**.

### What actually forces — or favours — a SCSS block

The real line is **not capability** — it's whether the markup is yours to put a
class on at all:

1. **Framework-private DOM you don't own → SCSS (hard rule).** You can't put a
   `className` on a CxJS widget's internal element (`.cxe-button-icon`,
   `.cxe-button-text`, …). The arbitrary-descendant-variant route
   (`[&_.cxe-button-icon]:rotate-180`) *technically* reaches it, but it hardcodes
   cx's private class into a utility and breaks silently if cx renames it. Style
   widget internals from a SCSS block on a wrapper you own. (Same surface as the
   §6 cx-default audit — you're reasoning about widget CSS either way.)

That is essentially the **only** hard trigger. In particular, **referencing a
DS/cx variable is not a reason to drop to SCSS**: the custom-property shorthand
(`shadow-(--cx-theme-focus-box-shadow)`, `duration-(--duration-base)`,
`ease-(--easing-standard)`, and the `*-[var(--…)]` long form) is a **token
reference**, not a raw arbitrary value — it points *at* the design system, so it is
allowed in utilities (see Forbidden Pattern #2's clarification). It is the supported
way to reach a token that has **no named utility** — e.g. a `--cx-theme-*` var that
lives outside the `@theme` namespaces. The only value that belongs nowhere is a
**raw literal with no token** (`shadow-[0_2px_4px_#000]`, `p-[15px]`) — and that is
forbidden in *both* homes equally; the fix is to add a token, not to pick SCSS.

### Don't split one element across both homes

Whichever home an element lands in, keep **all** of that element's styling there.
Do not put its layout in `class`/`className` and strand one rule — a focus ring, a
state — in SCSS. Reading one element then means reading two files.

```scss
// ✅ Header lives in SCSS (its chosen home) — layout AND focus ring together
.accordionitem_header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: $space-20;

    &:focus-visible { box-shadow: var(--cx-theme-focus-box-shadow); }
}
```

```tsx
// ✅ …or the same header lives entirely in utilities — layout AND focus ring together
<div class="flex items-center justify-between w-full p-2 focus-visible:shadow-(--cx-theme-focus-box-shadow)" …>

// ❌ straddling — layout in utilities, focus ring stranded in a SCSS rule
<div class="accordionitem_header flex items-center justify-between w-full p-2" …>
```

A genuinely static, stateless element may go either way; prefer a BEM block when
its name documents a DS node (and on a component's **top element**, as an
identification hook), otherwise utilities are fine. **Additive one-offs** layered on
a widget or BEM element stay utilities: `<Icon class="accordionitem_chevron size-4" />`.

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

### 🛑 A mod/state/child must contain ONLY what differs from its base (HARD RULE)

**A modifier, state, or child class must declare ONLY the properties that differ from
what the base class already sets. Never re-declare a property with the same value the
base already gives it — that is dead duplication.** Before adding a line to a
`.mod.block` / `.block.state` / `.block_element` rule, check the base: if the base
already sets that property to that value, the line is redundant and must be dropped.
The mod/state/child carries the **delta only**.

This applies in every direction:
- **mod/state → block:** a mod only overrides the properties it changes (see "Mods must
  specify all states they override" — the flip side: don't restate ones it *doesn't*).
- **child element → parent:** if the parent already centres/sizes/rounds its children,
  the child does not repeat those; it adds only what the parent can't provide for it.

> **Worked example (catalog `Avatar`, caught in review — twice).** The circle container
> and the initial-variant child both declared the same flex-centering, sizing, and
> radius:
>
> ```scss
> /* NO — .avatar_initial repeats what .avatar already sets */
> .avatar {
>     display: inline-flex;
>     align-items: center;      /* pointless: children are 100%×100% */
>     justify-content: center;  /* pointless */
>     width: 40px; height: 40px;
>     border-radius: 50%;
>     overflow: hidden;
>     &_initial {
>         display: inline-flex;     /* ← duplicate */
>         align-items: center;      /* ← duplicate */
>         justify-content: center;  /* ← duplicate */
>         width: 100%; height: 100%;
>         border-radius: 50%;       /* ← still duplicate here (see fix) */
>         background-color: …; color: …; /* real deltas */
>     }
> }
> ```
>
> **First fix wasn't enough.** Merely hoisting `width/height` and deleting the parent's
> `align/justify` still left `display: inline-flex` on *both* and `border-radius: 50%` on
> *both*. The real fix questions whether the parent needs those properties **at all**: if
> each child **rounds itself**, the parent needs no `border-radius`/`overflow`, and if
> only the initial centres text, the parent needs no flex. Push each shared value to the
> level that actually owns it — don't leave a value on the parent *and* re-apply it below.
>
> ```scss
> /* YES — every declaration lives in exactly one place */
> .avatar {
>     display: inline-block;                 /* distinct from the children's display */
>     flex-shrink: 0;
>     width: 40px; height: 40px;
>     /* no border-radius, no overflow — each child rounds itself */
>     &_image, &_initial {                   /* shared, declared once */
>         width: 100%; height: 100%;
>         border-radius: 50%;
>     }
>     &_image  { display: block; object-fit: cover; }        /* distinct display */
>     &_initial {
>         display: flex;                     /* distinct display — centres its letter */
>         align-items: center;
>         justify-content: center;
>         background-color: …; color: …; font-*: …; /* deltas only */
>     }
> }
> ```
>
> Now `display` is `inline-block` / `block` / `flex` — three different values, no repeat —
> and `width` / `height` / `border-radius` each appear **once**. **Lesson: don't just
> de-dupe a repeated line — ask whether the property belongs on the parent at all. A value
> that lives on the base *and* every child usually belongs only on the children (or only
> on the base).**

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
    outline: 2px solid var(--color-accent-background);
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
rounded-[8px]     // 8px = rounded-xs in the DS — use the named utility
text-[#51515C]    // Use the DS color token utility (e.g. text-accent-background)
p-[16px]          // 16px = p-4 (stock 4px grid; the DS defines no spacing tokens)
bg-[#F7F7F8]      // Use the DS surface token utility (e.g. bg-surface-background)

// ✅ OK - no standard class or token maps to the exact value needed
w-[calc(100%-2rem)]  // calc expressions can't be standard classes

// ✅ OK - custom-property references point AT a token, they don't bypass it
shadow-(--cx-theme-focus-box-shadow)  // cx-theme var with no --shadow-* utility
duration-(--duration-base)            // DS motion var (plain :root, no @theme)
bg-[var(--color-surface-background)]  // long form of the above (paren form preferred)
```

> **v4 scale shift.** The `rounded` / `shadow` / `blur` families each dropped one
> notch and gained an `-xs` step: v3 `rounded-sm` → v4 `rounded-xs`, v3 `rounded`
> → v4 `rounded-sm` (same for `shadow`/`blur`). A bare `rounded`/`shadow` carried
> over from v3 now renders a *smaller* value. Always use the explicit step.

**Rule of thumb:** Before using an arbitrary value, check whether a standard Tailwind utility **or a generated DS token utility** already covers it. If yes, use that. Only fall back to bracket notation when nothing maps to the exact value needed.

> **Custom-property references are NOT arbitrary values.** The paren shorthand
> `*-(--token)` (and its `*-[var(--token)]` long form) points *at* a DS/cx token,
> so it is always allowed — it's the supported way to reach a token that has no
> named utility (e.g. a `--cx-theme-*` var outside the `@theme` namespaces, or a
> motion var on plain `:root`). This rule targets **raw literals** (`p-[15px]`,
> `bg-[#f7f7f8]`, `shadow-[0_2px_4px_#000]`) that bypass the DS — not token refs.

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
    border: 1px solid $color-global-border;
    border-radius: $radius-sm;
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
    gap: $space-10;                          // DS spacing literal (4px)
    padding: $space-40;                      // DS spacing literal (16px)
    border: 1px solid $color-global-border;  // DS color token (mode-reactive)
    background-color: $color-surface-background;
    font-size: $font-size-lg;
}
```

Use the **generated DS tokens** for all sizing, spacing, color, and font-size
values — never raw `px` or hex. Color/radius/typography tokens are available both
as SCSS `$` variables (`src/_tokens.scss`, mode-reactive `var()` refs) and as
`@theme` custom properties / utility classes (in JSX `className`). Spacing has no
`@theme` token (stock 4px grid) — use Tailwind utilities in JSX, or the
`$space-*` literals for SCSS-only rules.

### 5. Raw off-grid spacing values — NEVER write raw `px` values off the DS grid

The design system is built on a fixed 4px spacing grid (DS `space/00`–`space/80`
= 1/2/4/6/8/12/16/20/24/32/40px). Raw values like `3px`, `5px`, `7px` written
directly in CSS/SCSS are forbidden. Use Tailwind utility classes or the
`$space-*` SCSS literals instead.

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

> **Spacing tokens (resolved in issue #5).** **No DS token may take a
> bare-numeric Tailwind spacing key** that shadows stock spacing (e.g. mapping
> DS `space/30` to `--spacing-30` would redefine Tailwind's `p-30`). Since the
> Telco DS scale *is* Tailwind's stock 4px grid, the resolution was to define
> **no `--spacing-*` tokens at all** — use stock utilities (`p-3`=12px, …) in JSX
> and the `$space-*` literals (`src/_tokens.scss`) for SCSS-only rules.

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

### Theme bootstrap — custom chain (`src/theme/`)

The CxJS widget theme is loaded **once**, at the SCSS entry (`src/index.scss`),
into the Tailwind `components` cascade layer — so Tailwind utilities (which land
in the later `utilities` layer) reliably win over widget defaults. Rather than
`load-css`-ing the `cx-theme-variables` package entry directly, the app loads its
**own** theme chain so it can inject app-level map extensions:

```scss
// src/index.scss
@use "sass:meta";

@layer components {
  @include meta.load-css("./theme/index");
}
```

```scss
// src/theme/index.scss — reproduces the package chain, inserts ./maps before cx/src/index
@use "cx-theme-variables/src/variables" as *;
@use "cx-theme-variables/src/maps" as *;
@use "./maps" as *;                         // ← app-level mod/state merges
@use "cx-theme-variables/src/functions" as *;
@use "cx/src/index" as *;                    // generates widget CSS from the maps as they now stand
@use "cx-theme-variables/src/overrides";
```

The chain is **order-sensitive** (modern Sass modules): every map/variable
configuration must run *before* `cx/src/index` generates the widget CSS. The DS →
`cx-theme-*` bridge (issues #5/#15) is untouched — the package's
variables/maps/overrides are reused verbatim; the app only adds the `./maps` step.

### Adding a widget `mod` the DS has but CxJS lacks (map-merge)

When a confirmed DS variant has no stock CxJS mod (cx Button ships only
`primary` / `danger` / `hollow` / `secondary`), **add it as a real mod via the
SCSS map-merge** — never with `className` overrides on widget internals, and never
by faking it per-instance. One file per widget under `src/theme/maps/`, registered
in `src/theme/maps/index.scss`:

```scss
// src/theme/maps/button.scss — DS Button "Mod = Subtle" (transparent, fills on hover)
@use "cx/src/maps" as *;
@use "cx/src/util/scss/deep-merge" as *;

$cx-button-mods: cx-deep-map-merge(
    $cx-button-mods,
    (
        subtle: (
            default: ( background-color: transparent, border-color: transparent,
                       color: var(--color-global-text), box-shadow: none ),
            hover:   ( background-color: var(--color-strong-background-hover),
                       border-color: transparent, box-shadow: none ),
            active:  ( background-color: var(--color-strong-background-active),
                       border-color: transparent ),
            disabled: ( background-color: var(--color-strong-background-alt),
                        color: var(--color-global-text-subtle),
                        border-color: var(--color-strong-background-alt) ),
        ),
    )
);
```

cx compiles this to `.cxb-button.cxm-subtle { … }`, so call sites use a clean
`<Button mod="subtle" />` — identical ergonomics to the stock mods. **Rules:**

- Merge into the widget's mods map (`$cx-button-mods`) or state-style map
  (`$cx-button-state-style-map`) with `cx-deep-map-merge` — see
  `node_modules/cx/src/widgets/Button.maps.scss` for the map shape and the stock
  state keys (`default`/`hover`/`focus`/`active`/`disabled`).
- Values are DS **semantic** custom properties (`var(--color-*)`,
  `var(--cx-theme-*)`), never raw hex/px — so the mod follows light/dark mode.
- **cx generates `:hover` / `[disabled]` as separate rules from `default`**, so a
  mod's `default` bg/box-shadow leaks into those states unless re-set. Null them
  explicitly (e.g. `box-shadow: none` in `hover`, a full `disabled` block) — see
  `src/theme/maps/button.scss` for the worked 5-mod Button.
- Only for a **confirmed DS variant**, read from the DS node. An unverified mod is
  a guess; confirm the variant (and its exact spec) against the DS first.
- **This holds even when the variant looks "container-scoped."** If a widget only
  needs the mod inside some wrapper (e.g. a `Tab` that goes folder-shaped only in a
  `.tabbar.cxm-secondary`), still add it as a real widget mod and pass
  `mod="<name>"` on the widget — do **not** reach for a `.wrapper .cxb-<widget> {…}`
  descendant override in the wrapper's component SCSS. A `.cxb-*` selector outside
  `theme/` is the same smell as one in `maps/`: mods belong in the widget's mod map.
  (Worked example: the DS "Secondary Tab" folder shape is the `secondary` mod in
  `src/theme/maps/tab.scss`, applied via `<Tab mod="secondary">`; the container mod
  lives separately in `components/tabbar/index.scss`.)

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
