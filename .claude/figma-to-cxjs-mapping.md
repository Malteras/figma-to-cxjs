# Figma DS → CxJS Component Mapping

> **Generic methodology for mapping ANY Figma design system into CxJS** — which
> node becomes which widget, how DS variants become CxJS `mod`s, and how to
> add/override a `mod` via the SCSS map layer. Read it before mapping any DS
> component, whatever the DS.
>
> Companion docs: [`cxjs/INDEX.md`](cxjs/INDEX.md) (the router into how to write the
> resulting CxJS) and [`css-conventions.md`](css-conventions.md) (tokens, widget
> theming, the custom theme chain). This file is the single place for the
> **mapping + mod** rules; it links out for the deep framework/CSS mechanics.

> ⚠️ **Examples are examples, not law.** §1–§7 are the **generic rules** — they
> apply to every DS component you map. Every concrete reference in this file —
> the Telco DS, its file key, `Button`, its mods (`primary`/`danger`/`subtle`/…) —
> is a **worked example** marked _“Example”_, showing *how* to apply a rule.
> **None of it is a hardcoded mapping.** Substitute the DS / component / widget /
> tokens you are actually working on. §8 is a running **log of past mappings** —
> records of the process in action, not a table to copy.

---

## The workflow — a layout frame in, CxJS out (start here)

> **This is the entry point for the generator.** A Figma **layout frame** — built
> only from DS component instances — comes in, and convention-compliant CxJS comes
> out. This file decides *what each Figma node becomes*;
> [`cxjs/INDEX.md`](cxjs/INDEX.md) routes you to the rules for *how to write* the
> resulting CxJS. The rationale and the rejected alternatives are in
> [`../docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md`](../docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md)
> and `CONTEXT.md`.
>
> **Open the DS node — always.** An earlier version of this workflow said the DS
> file was "sealed" and that the tokens plus the seed table below were its
> substitute, so only layout frames were ever read. That is **not** how this project
> works: §1 (and `../CLAUDE.md`) require you to drill into the real component node
> before building anything, and every entry in the §8 log was written that way. The
> layout frame tells you *which* component and *which* variant; the DS node is truth
> for *what the component is*.

### Widget-first decomposition

Map every DS element to a **real CxJS widget wherever one exists**; hand-author
custom markup **only** for layout and for DS elements with no widget equivalent.
Minimal hand-styling is the goal — the global `cx-theme-variables` theme (bridged
from the DS in `src/index.tsx`) already carries the DS colours, metrics and
typography, so **don't reach for CSS by reflex**.

But "the theme is wired" is **not** the same as "this widget matches the DS". A DS
frame specifies only a *subset* of a widget's look; cx ships a *superset*. You still
owe the per-state, per-mod audit in **§6** before calling a widget done — the Button
needed four hand-written corrections (resting shadow, press dip, hover border tint,
disabled border ring) *after* the theme had done its job.

### Identification is by the mapping table, NOT by node name

DS component instances are named in **design terms** (`Button`, `Table`, `Tag`,
`Select Field`, `App Layout`), **not** `cx/*`. CxJS alignment lives at the *token*
level (`cx-button/*`, `cx-input/*`), not the component name. **Never** infer the
target widget from the node name alone — *design names lie* (`Table` is a CxJS
`Grid`, not a thing to hand-build). Always resolve through the mapping table below,
then classify with the **four kinds** in §2.

### Seed mapping table

Authoritative DS-component → CxJS target. **Seeded** below; **grown** by
report-and-classify (an unmapped component is an Unknown — §2). Confirmed entries:

| DS component(s) | CxJS target | Kind |
| --- | --- | --- |
| `Button` | `Button` | leaf |
| `Link` | `Link` | leaf |
| `Pagination` | `Pagination` | leaf |
| `Select Field` | `LookupField` (chosen over `Select` — native `<select>` can't style the DS overlay/tags; see the §8 entry) | leaf |
| `Table` (+ `Row` / `Cell` / `Header Cell`) | `Grid` (columns + records) | subtree |
| `Menu Item` | `Menu` / `MenuItem` | subtree *(confirmed 2026-07-23 — see the §8 entry)* |
| `Nav Item` / `Nav Group` / `Nav Title` / `Nav Separator` (DS "Aside Nav" `41:1231`) | **catalog component** `nav` — built ON cx **`Link`** (`href`/`url`/`match` ⇒ the DS Active = current route) (built) | kind-3 |
| List rows | `List` | subtree |
| `Section` | `Section` | leaf |
| `Window`, `Toast`, `Tooltip`, `Dropdown` | `Window` / `Toast` / `Tooltip` / `Dropdown` | leaf |
| `TextField`, `NumberField`, `TextArea`, `Checkbox`, `Radio`, `Switch`, `Calendar`, `DateTimePicker`, `MonthPicker`, `ColorField`, `Wheel`, `Label` | matching `cx/widgets` form widget | leaf |
| `Tag`, `Breadcrumbs`, `Spotlight` (`2452:12711`), `Notifications` (`2445:11604`), `User Manu` (`662:4601`, DS spelling) | **catalog component** — all built; the last three are the App Layout header/footer slot fillers (Spotlight ships as `search-button` + `search-overlay`, `User Manu` as `user-menu` — named after what the code is, per §2) | kind-3 |
| `Floating Button` (DS split button, node `818:1865`) | **catalog component** `split-button` (built) | kind-3 |
| `Accordion` + `Accordion Item` (DS nodes `1244:2676` / `683:1642`) | **catalog component** `accordion` (built) | kind-3 |
| `Tabbar` (+ `Tab` / `Secondary Tab`, DS node `15:30`) | **catalog container** `tabbar` wrapping cx **`Tab`** widgets (built) | kind-3 container + leaf |
| `Alert` (DS frame `275:69`, `Mod = Danger \| Warning \| Positive`) | **catalog component** `alert` — a functional component that **extends the cx `Toast` overlay** (`styled={false}`), rendering the DS banner as a top-center toast (built) | kind-3 + leaf overlay |
| `App Layout` (+ `Aside` / `Main` / `Main Header`, DS node `662:2918`, `Navigation State = Expanded \| Collapsed \| In Dropdown`) | **catalog component** `app-layout` — one shell with five open slots (`logo` / `nav` / `asideFooter` / `header` / `children`) and two state bindings (`collapsed` / `panelOpen`); all three variants built, `In Dropdown` on a cx `Dropdown` | kind-3 |
| Generic containers (rows, columns, spacers with no DS component behind them) | custom markup (`FlexBox` / `<div>`) | kind-4 (layout) |

> The form-widget row is the DS **Components** collection (the 18 `cx-*` widgets
> from issue #15) — they are already DS-themed globally; just pick the widget.

**Variants are handled in §3–§5.** A frame instance carries a Figma variant (Type /
Size / State) that maps to the widget's CxJS **`mod`/prop**, never to `className`
overrides on widget internals: §3 for the baseline-maps-to-nothing rule and the
per-value decision, §4 for the prompt-the-user rule when a DS variant collides with
a `mod` cx already ships, §5 for adding a mod via the SCSS map-merge. The worked
Button variant set lives in the §8 Button entry.

### Catalog protocol (kind-3 components)

- Catalog lives in `components/<name>/` (kebab-case; four files — see §2's scaffold).
- **Grown lazily:** the first frame needing a `Tag` authors `components/tag/`;
  later frames import it.
- **Catalog-first check (mandatory):** before authoring any kind-3 element, check
  whether `components/<name>/` already exists and **reuse** it.
- **No-rebuild guard (load-bearing):** author a catalog entry **only after**
  confirming no CxJS widget covers it — *including under another name*. If unsure,
  it's an Unknown → report. And before building standalone, survey cx for the
  closest behavioural match to **build on** (the kind-3 hard rule in §2).
- **API mirrors the DS variant set:** props derive from the DS component's Figma
  variants (`Tag` → `status: active | in-design | rejected | …`), not ad hoc per frame.
- Styled with DS tokens per [`css-conventions.md`](css-conventions.md), read off the
  DS node (§1) and the frame's bindings.

### Acceptance bar

- **Hard gate (must pass):** `vite build` green + convention audit (no raw px/hex,
  flex+`space/*` layout, widgets use `mod`s not overrides) + every frame binding
  resolved-to-token or reported.
- **Advisory:** run the app, compare the rendered route side-by-side with the
  Figma `get_screenshot` of the same frame by eye.
- **Rejected:** pixel-diffing — chasing pixel-equality pushes toward off-grid hacks
  that defeat the token discipline.

---

## 1. Source of truth: drill to the DS node (HARD RULE)

**Before designing or implementing ANY DS component, drill through the Figma DS
file and inspect the actual component node. The node is the source of truth — not
a doc, not this file's tables, not memory.** (Mirrors the rule in
[`../CLAUDE.md`](../CLAUDE.md).)

- Walk the DS with the **read-only** MCP tools: `get_metadata` (structure) →
  `get_design_context` / `get_variable_defs` / `get_screenshot` on the component
  node. If a top call returns only one page, **keep drilling** (`get_metadata` on
  a node id, then its children) — don't conclude "not there." **Never**
  write/publish to Figma (see memory `never-modify-figma`).
- **Geometry & composition → `get_design_context`, never inferred.** For anything
  geometric — corner rounding (WHICH corners), per-side borders, gaps, segmentation,
  flex/overlap — `get_design_context` is the **only** read tool with per-corner/per-side
  fidelity. A `get_variable_defs` value (e.g. `radius/xs: 8`) tells you the number but
  **not which corner/side it binds to**, and a `get_screenshot` at small native size
  hides sub-pixel detail (square inner corners of a segmented pair). Pull
  `get_design_context` on the actual variant before assuming any shape (pitfalls **P9**).
- **Layout URL → resolve every instance back to its DS master node.** When the
  user sends a Figma **layout** URL, the DS is connected to it: its component
  instances are instances of DS masters. For each DS component in the layout, do
  **not** design from the layout instance alone — go to the design system, find
  that component's master node, and inspect it there for the full variant set +
  bound tokens. The layout tells you *which* component and *which* variant is used;
  the DS node is truth for *what the component is*.
- **Composite / full-layout page → MUST `get_design_context` on the composite to read
  how components CONNECT.** Resolving each instance to its master (above) tells you what
  each part *is* in isolation — it does **not** tell you the **relationships**: which
  component nests inside which, ordering, spacing/gaps between them, alignment, whether
  two parts are one assembled unit vs. independent siblings. That wiring lives only in
  the composite's own structure, and `get_design_context` on the layout node is the only
  read tool that returns it (flex/grid, gaps, nesting, z-order). `get_metadata` gives the
  tree but not the layout CSS; a screenshot is ambiguous at small sizes. So for any
  composite/layout page, pull `get_design_context` on the composite **before** concluding
  how the components relate — never infer the assembly from the individual masters +
  a thumbnail (this is the same failure class as **pitfalls P9**, one level up: P9 is the
  geometry of one component, this is the geometry of how components join).
- **If a doc/table contradicts the node, the node wins — fix the doc.**

> **Example (this project's current DS).** The DS is the **Telco Design System**,
> file `YNlF4oqlgUjnRPRW7AWVZg` — components **and** tokens live in the same file.
> Its `Button` component set is at node `24:19` → frame `28:5`. (A first attempt
> stopped at the file's "Colors" page and wrongly concluded the component wasn't
> there — the fix was to drill into the node id. For a different DS, substitute its
> file key and node ids.)

---

## 2. Which node becomes what (the four kinds)

Identify the CxJS target through the **mapping table**, never by the node's design
name — design names lie. The table itself is in
[the workflow section above](#the-workflow--a-layout-frame-in-cxjs-out-start-here); the
rationale is in
[`../docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md`](../docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md).
The kinds:

1. **leaf → widget (1:1)** — the node maps to one CxJS widget; variants become
   `mod`/props (§3). _Example:_ `Button`→`Button`, `Link`→`Link`.
2. **subtree → one widget + config** — a whole DS subtree collapses to one widget.
   _Example:_ `Table` + `Table Row` + `Table Cell` + `Table Header Cell` → one `Grid`
   (columns array + records binding). **The inner Row/Cell instances are structural
   scaffolding — do NOT generate components for them.**
3. **no widget → catalog component** — a reusable `createFunctionalComponent` in
   `components/<name>/`. _Example:_ `Tag`, `Breadcrumbs`.
4. **layout → custom markup** — `<div>`/flex. _Example:_ the rows, columns and
   spacers with no DS component behind them. (Not `App Layout` — an early table row
   called the shell "layout" and it was rewritten to kind-3; see the §8 entry.)

> **🛑 BUILD ON AN EXISTING cx WIDGET BEFORE BUILDING FROM SCRATCH (kind-3 HARD
> RULE).** When a DS component has **no direct cx widget** (kind-3), do **not** jump
> straight to a bare-`<div>` `createFunctionalComponent`. First **survey the existing
> cx widgets for the closest behavioural match and compose/extend it** — reuse its
> machinery (portal, overlay, animation, bindings, a11y, keyboard handling) and only
> add the DS-specific content + styling on top. A standalone build is the **last
> resort**, taken only when no cx widget carries useful behaviour. Because picking the
> base widget is a design decision, **present the candidate(s) + the from-scratch
> option and confirm with the user** (like a §4 mod collision / §2 Unknown).
> _Worked example:_ DS **Alert** → a functional component that **extends cx `Toast`**
> (`styled={false}` strips the pill chrome; the overlay gives the top-center portal +
> transition + `timeout` + re-fireable binding for free). It was first built
> standalone, then rebased onto `Toast` when the behaviour (top-center overlay) matched
> — see the §8 Alert entry. Contrast `Card`/`Breadcrumbs`, where **no** cx widget fit,
> so a standalone build was correct.

A DS component **not** in the mapping table is an **Unknown**: stop, propose a
classification with reasoning, and add the table row on user confirmation. Never
guess (it risks rebuilding an existing widget under another name).

### Naming — after the cx WIDGET, not the DS name, when they diverge (ASK the user)

When the DS component maps onto a cx widget whose name **differs** from the DS name —
**especially** when cx *also* ships a widget carrying the DS's name that you are **not**
using — name the code artifacts (showcase entry file + export, theme-map file, registry
`id`, the `@use`) after the **cx widget you actually used**, never after the DS name. A
`select.tsx` / `select.scss` / id `select` while the code drives cx `LookupField` misleads
every reader into expecting the cx `Select` widget — a real collision, since cx has one.
The DS name is *display* truth (keep it as the nav label / h1); the cx widget name is *code*
truth.

Because dropping the DS name is a deviation, **surface it with the widget-mapping choice** —
when you `AskUserQuestion` which cx widget to map onto (e.g. Select→`Select` vs `LookupField`),
**also ask how to name the new component**, stating plainly that although Figma calls it
"Select" the code will be named after the cx widget (`LookupField`) because it fits
styling-wise and avoids the cx-`Select` collision. Only proceed on the user's pick.

> **Worked example (Telco "Select Field" → cx `LookupField`).** cx ships a `Select` widget
> (native `<select>`) we did NOT use, so the files are `lookupfield.tsx` / `lookupfield.scss`,
> export `LookupFieldShowcase`, registry id `lookupfield` — *not* `select.*`. Nav label / h1
> stay "Select Field" (the DS name). See the §8 findings entry.

### Kind-3 scaffold — helpers go in `util.ts`, NOT `model.ts` (HARD RULE)

When you create a new catalog component folder (`src/components/<name>/`), the scaffold is
**four** files, not three:

```
src/components/<name>/
├── index.tsx     # the createFunctionalComponent + JSX
├── index.scss    # the block's styles
├── model.ts      # types/interfaces ONLY (+ `export const $m` if the component needs a model)
└── util.ts       # every pure helper function the component uses
```

`model.ts` is a **types file**. The *only* runtime code allowed in it is
`export const $m = createModel<Model>()` (see
[`cxjs/conventions.md`](cxjs/conventions.md) — "Keep `model.ts` focused on types" and
"Feature-specific helpers → a `util.ts` colocated with the feature folder"). Anything that
*computes* — record builders, lookup maps, index/position math, formatters — belongs in
`util.ts` and imports its types from `./model`.

Kind-3 DS components almost always need one, because the component owns the rules the DS
encodes positionally or per-variant (§7): the `Repeater` record builder, the mod→glyph map,
the "line on every row but the last" default. That is exactly `util.ts` material.

> **Worked example (Timeline).** `buildRecords(items)` + the `MOD_ICON` mod→glyph map were
> first written into `timeline/model.ts` — wrong file. They moved to `timeline/util.ts`,
> leaving `model.ts` holding `TimelineMod` / `TimelineItem` / `TimelineRecord` /
> `TimelineProps` and the DS-mapping doc comment. Same fix applied to `wizard`,
> `breadcrumbs` (`buildRecords`) and `pagination` (`buildPages`).

**Import shape:** `index.tsx` imports types from `./model` and helpers from `./util` — two
imports, not one. Don't re-export the helpers through `model.ts` to keep a single import
line (that violates the "no re-export intermediaries" rule).

---

## 3. Variants → `mod` / props (never CSS overrides)

A DS component has variant **properties** (e.g. a `Mod` axis × a `State` axis). Map
each value to the widget's CxJS **`mod`/prop**, never to `className` overrides on
widget internals. Read the real variant set from the node (§1).

### The baseline variant maps to NOTHING — no prop, and no name in the prop type

**Every DS variant axis has a resting value** — `Default`, `Neutral`, `Idle`, `Normal`,
`Regular`. That value is **not** a mod. It is what the component looks like with no mod at
all, so it maps to **no prop at the call site**, and the component's own prop type must
**not offer it as a value**.

```tsx
// ❌ WRONG — the DS frame uses the "Default" variant, so the variant name got written down
<Tabbar mod="default">…</Tabbar>       // emits a dead `cxm-default` class; changes nothing

// ✅ CORRECT — the baseline is the absence of a mod
<Tabbar>…</Tabbar>
<Tabbar mod="secondary">…</Tabbar>     // only the non-baseline variant is named
```

```ts
// ❌ WRONG — naming the baseline in the union invites the call site above
mod?: "default" | "secondary";

// ✅ CORRECT — the baseline has no name, so writing it does not compile
mod?: "secondary";
```

Two reasons this is a hard rule and not a style note:

1. **The SCSS is already built this way.** The base block *is* the baseline look, so a
   `cxm-default` class has no rule behind it — `components/tabbar/index.scss` says exactly
   that in its own comment. The prop was pure noise, but the type made it writable.
2. **It is a translation artefact, and the most likely mistake in this whole pipeline.**
   §3 says "map each DS variant value to a mod", and the layout frame will usually be
   using the baseline variant — so the mechanical move is to write the variant's name down
   as a mod. Resist it. What the frame is telling you is "nothing special here".

This has now been rediscovered per-component three times — Button (`Mod = Neutral` → no
mod, §8), Alert (three mods, no Default/Neutral), Tabbar (`mod="default"`, shipped by
mistake in #52 and caught in review). It is a property of the DS's variant model, not of
any one component: **write no prop, and give the baseline no name.**

### For each remaining (non-baseline) DS variant value, exactly one of these is true

- **A CxJS `mod`/prop already covers it** → use it. _Example:_ `State = Disabled` →
  `disabled`. Reconcile its tokens to the DS if they differ (§5).
- **It overlaps an existing CxJS `mod`** (same concept, maybe a different name) →
  **this is a collision — prompt the user** (§4).
- **No stock CxJS `mod` covers it** → add a new `mod` via the SCSS map-merge (§5).
- **It's an off-variant per-instance tweak** (a raw, unbound value on one layout
  instance, not part of the component's DS variant set) → **stop and report it**;
  do not snap it to a token and do not emulate it with overrides. *How you spot one:*
  layout frames keep the DS variables **bound**, so `get_variable_defs` comes back with
  DS token names. A property arriving as a **raw value with no binding** is the signal of
  a deliberate instance-level alteration.

---

## 4. Mod collisions — ALWAYS prompt the user (decision rule)

**When a DS variant resembles a `mod` CxJS already ships, do NOT silently decide.
Stop and ask the user which way to go.** Two valid paths, and it's the user's call:

- **(a) Map to / override the existing CxJS mod** — reuse the existing mod name and
  reconcile its tokens to the DS values (via the map-merge, §5). Keeps the CxJS
  vocabulary; fewer mods. Best when the DS variant *is* that concept under another
  name. (Optionally also register the DS-faithful name as an **alias** so both work.)
- **(b) Create a new mod via the SCSS maps** — add a distinctly-named mod (§5) and
  leave the existing one alone. Best when the DS variant is a genuinely different
  style that shouldn't hijack the existing mod's meaning.

Present both with the trade-off and **only proceed after the user picks** (use
`AskUserQuestion`). Do not assume a name match implies an intent match, and do not
assume a near-match should be merged.

> **Worked example (not a rule — Telco `Button`), all decided _with_ the user:**
> - DS `Primary`/`Danger` ↔ cx `mod="primary"`/`"danger"` → **path (a)**, reconciled
>   to the DS tokens (exact name + concept match).
> - DS `Subtle` ↔ cx `mod="hollow"` (both: transparent, fills on hover) → **path
>   (a)** onto `hollow`, **exposed under both names** (`mod="hollow"` and the alias
>   `mod="subtle"`).
> - DS `Link Button` → **path (b)**, a new `mod="link"` (cx's `LinkButton` is a
>   separate widget, not a button mod — no overlap).
>
> The `Subtle` case is the cautionary one: it was first built as a silent new mod
> before the user flagged the `hollow` overlap — exactly the prompt this section
> now requires.

---

## 5. Adding / overriding a `mod` via the SCSS map-merge

The v26 mechanism behind both §4 paths. The widget CSS comes from the
`cx-theme-variables` package, so the app runs its **own** theme chain to inject map
extensions before cx generates the widget CSS. Full detail (and why) in
[`css-conventions.md` → "Theme bootstrap" + "Adding a widget `mod`"](css-conventions.md).

**Where:** one file per widget under `src/theme/maps/` (e.g. `button.scss`,
`grid.scss`), registered in `src/theme/maps/index.scss`; the chain
`src/theme/index.scss` `@use`s `./maps` *after* the package maps and *before*
`cx/src/index`.

> **Ladder + folder contract (HARD RULE, full version in
> [`css-conventions.md` → "Theming priority ladder"](css-conventions.md)).** Reconcile
> in order: **(1)** map an existing cx theme var in `themePreset` (`src/index.tsx`) —
> never write CSS for a slot a var already covers; **(2)** else `cx-deep-map-merge` here;
> **(3)** else raw CSS in `src/theme/overrides/<widget>.scss` (last resort — shared-map
> deltas needing scoping, track/child-glyph slots, `:has()`/`backdrop-filter`). A
> `maps/*.scss` file holds **ONLY map merges** — a raw `.cxb-*`/`.cxe-*` selector there
> is a smell; move it to `overrides/`.

**How:** `cx-deep-map-merge` into the widget's mods map (`$cx-<widget>-mods`) or
base state-style map (`$cx-<widget>-state-style-map`). cx compiles each mod key to
`.cxb-<widget>.cxm-<name>`, called as a clean `mod="<name>"`.

```scss
// EXAMPLE TEMPLATE — src/theme/maps/<widget>.scss
// Replace <widget> / <modname> / the tokens with the spec you read from the node.
@use "cx/src/maps" as *;
@use "cx/src/util/scss/deep-merge" as *;

$cx-<widget>-mods: cx-deep-map-merge($cx-<widget>-mods, (
    <modname>: (
        default:  ( background-color: ..., border-color: ...,
                    color: ..., box-shadow: ... ),
        hover:    ( background-color: ..., box-shadow: none ),
        active:   ( background-color: ... ),
        disabled: ( background-color: ..., color: ..., border-color: ... ),
    ),
));
```

**Rules:**

- Values are DS **semantic** custom properties (`var(--color-*)`,
  `var(--cx-theme-*)`), never raw hex/px — so the mod follows light/dark mode.
- Find the map shape + stock state keys (`default`/`hover`/`focus`/`active`/
  `disabled`) in the widget's own cx source, e.g.
  `node_modules/cx/src/widgets/Button.maps.scss`.
- **cx generates `:hover` / `[disabled]` as separate rules from `default`**, so a
  mod's `default` bg/box-shadow bleeds into those states unless re-set. Null them
  explicitly (`box-shadow: none` in `hover`, a full `disabled` block).
- To **alias** one mod under two names (a §4 path-(a) option), point both keys at
  the same shared map variable.
- Mode-dependent values (color/shadow) the DS doesn't supply for the other mode →
  don't fabricate; source the value or report (see token-migration policy).

> **Example (Telco `Button`):** the real implementation of the above — 5 mods, the
> `hollow`/`subtle` alias, exact hover/active tokens, shared disabled — lives in
> `src/theme/maps/button.scss`. Read it as a concrete reference for the template.

---

## 6. The DS frame is a SUBSET — audit & strip the cx default superset (HARD RULE)

**What you read from a DS component node is only the styling the DS *chose to
define*. The CxJS widget you map onto ships a FULL stylesheet — a superset. cx
adds props and states the DS never specified (motion, press affordances, hover
tints, focus rings, resets). Reconciling the DS-defined properties is NOT enough:
you must also audit what cx adds and decide, per prop, whether it stays or is
stripped.** Missing this is invisible in a token audit (every DS value *is*
correct) yet visibly wrong in the running app (e.g. the button dips on press, a
faint border tints on hover — neither is in the DS).

> **🛑 HARD RULE — OMISSION ≠ NONE. A property the DS does not show is NOT
> "nothing": cx's default for it still renders.** This is the most common leak and
> the easiest to miss, because you only reconcile what you *see* in Figma — and the
> DS is silent on everything else. cx ships a value for **every** CSS property, in
> the base `default` **and inherited into every state**, plus a `state-mix`
> mechanism and **stock mods you never asked for**. So:
>
> - **You must reconcile what the DS OMITS, not just what it shows.** For each
>   property the DS leaves undefined in a state/mod, **explicitly set it to the DS's
>   implied no-op** — `border-color: transparent`, `box-shadow: none`, `top: 0`,
>   `background-color: transparent` — in that state's map key. Do **not** rely on
>   "I didn't set a border, so there's no border": the base `default` sets
>   `border-color`/`border-width: 1px`/`border-style: solid`, and it **leaks into
>   `:hover` / `:focus` / `:active` / `[disabled]` / every mod** you don't override.
> - **No-op means the neutral value, NOT an approximation.** Setting a border to the
>   *fill color* is wrong when the fill is **semi-transparent**: backgrounds paint
>   under the border (`background-clip: border-box`), so a same-color border
>   **stacks** at the 1px edge and renders a darker ring. Use `transparent`.
> - **Enumerate cx's COMPLETE surface, then diff against the DS:** read the widget's
>   `*.maps.scss` (base `default` + every state) AND the compiled CSS for the widget
>   (it also shows `state-mix` `color-mix(...)` rules and **every stock mod** cx
>   compiles — e.g. Button ships `secondary`, `hollow`). Any property/state/mod cx
>   emits that the DS doesn't sanction is a leak: null it, or (for a whole stock mod
>   with no DS equivalent) **do not expose it** and document that only the DS-mapped
>   mods are supported.
> - **Verify in the COMPILED CSS, per state and per mod** — `grep` the
>   `.cxb-<widget>*` rules and confirm every leak-prone prop (`border-color`,
>   `box-shadow`, `background-color`, `top`, `cursor`) is the DS value or a no-op.

> **⚠️ The MCP is itself a subset of the DS — MOTION is the trap.** The Figma MCP
> read tools (`get_design_context` / `get_metadata` / `get_variable_defs` /
> `get_screenshot`) only return the **static** design. A component's **motion**
> (transition type / easing / duration on hover/press) lives in the **prototype
> layer** as `reactions[].transition` (Figma "Smart Animate · Ease Out · 300ms"),
> which **none of the MCP tools expose.** So "the MCP shows no `transition`" does
> **NOT** mean the DS has no motion — it usually means the DS *does* define motion
> and you can't see it through the MCP. Before treating a `transition` as a cx
> default to strip, **check the prototype**: the Figma **REST API**
> (`GET /v1/files/:key/nodes?ids=…` → each node's `interactions`/`reactions` carry
> `transition: { type, easing, duration }`; needs a `file_content:read` token) or,
> manually, the **Prototype tab** on the component. Reconcile the CSS `transition`
> to that timing — do not null it.

**Procedure (run once per widget you map):**

1. **Dump the widget's full default CSS** — every rule for the base selector and
   each state (`:hover`, `:focus`, `:active`/`.cxs-pressed`, `[disabled]`). Read
   it from the running app's computed styles or the widget's `*.maps.scss` in
   `node_modules/cx/src/widgets/`. **Also pull the DS component's prototype motion**
   (per the ⚠️ above) so you can tell DS-defined motion from a cx default.
2. **Classify every property into three buckets:**
   - **A — Framework plumbing** (`position`, `box-sizing`, `display`,
     `appearance`, `user-select`, `cursor`, `border-style`, `white-space`, derived
     `height`, `font-family: inherit`). The DS has no concept for these; they are
     required and harmless. **Keep.**
   - **B — Accessibility the DS frame omits** (typically `:focus` / focus-visible
     ring). DS spec sheets routinely show no focus state. **Keep — a11y is the one
     exception to strict-strip.** Reconcile its token to a DS focus spec if one
     exists; else leave the cx default and **report** it as un-reconciled.
   - **C — Genuinely-cx-added visual the DS never sanctioned** (`:active { top }`
     press shifts, hover/border `color-mix` tints, default elevations). **This is
     the decision bucket.** NB: `transition`/motion does **not** belong here by
     default — it's usually DS-defined in the prototype (see ⚠️); resolve it
     against the prototype timing, not as a strip.
3. **Decide Bucket C with the user** (it's a policy call, like a mod collision —
   don't decide silently). Two stances:
   - **Strict strip — DS only:** null every Bucket-C prop so the widget renders
     *exactly* the DS spec (no press shift, no tint). The default for a DS-faithful
     sandbox. (Motion is still reconciled to the prototype, not stripped.)
   - **Keep framework polish:** retain cx's deliberate affordances (press shift),
     stripping only clearly-wrong visible leaks. Use when the team wants cx's feel.
4. **Null every property the DS omits (the 🛑 rule above).** For each state/mod,
   walk cx's property list and set every prop the DS doesn't define to its no-op
   (`border-color: transparent`, `box-shadow: none`, `top: 0`, …) — not just the
   props cx visibly adds. Inherited base props (`border-*`) leak into states you
   don't touch; a stock mod with no DS equivalent is not exposed.
5. **Apply via the same map-merge as §5** — set the prop in the relevant state key
   of `$cx-<widget>-state-style-map`: null a cx leak/omission (`top: 0` in `active`,
   `border-color: transparent` in `hover`/`disabled`) **or** reconcile motion to the
   DS prototype (`transition: all var(--duration-base) var(--easing-standard)` in
   `default`). Never a `className` override. Verify in the **compiled** CSS,
   per state **and per mod**.

> **Worked example (Telco `Button`, strict-strip chosen with the user):** cx's
> default Button had two genuine cx-added leaks absent from DS node `28:5` —
> `:active { top: 1px }` (DS active is a bg change, no shift) and `:hover {
> border-color: color-mix(…) }` (DS neutral hover border is transparent) — both
> **nulled** (`top: 0` / `border-color: transparent`). `transition` was the trap:
> the MCP showed none, so it was first wrongly nulled — but the DS **prototype**
> defines **Smart Animate · Ease Out · 300ms** on idle→hover (confirmed via the
> REST API), so it was **restored** to that timing
> (`transition: all var(--duration-base) var(--easing-standard)`, tokenized in
> `tailwind.css`). The `:focus` ring (Bucket B) was **kept** for accessibility and
> flagged — the DS prototype has no focus state (a designer comment on the file
> even asks "focus state is missing?").
>
> **Omission leaks later found (the 🛑 rule in action):** `[disabled]` rendered a
> faint 1px ring — its `border-color` had been set to the *fill* color
> (`strong/background-alt`, semi-transparent), which stacked over the same-color bg.
> Fixed to `border-color: transparent` (uniform fill, matches the DS). And
> `.cxm-hollow:focus` leaked a list-item `background-color` (cx's stock `hollow`
> ships a `focus` map; `subtle` is aliased onto it) → nulled to `transparent`.
> cx's stock `secondary` mod (no DS equivalent) is left **unexposed**, not
> reconciled. See the §8 findings entry.

### Snap Figma-derived geometry to the grid — never copy fractions (HARD RULE)

Figma measurements often come out fractional (stroke extents, cap overhangs,
scaled viewBox math: `1.6px`, `2.533→13.467`, `28.8`, `43.733`). **Never carry
those fractions into code.** When translating a Figma-derived geometry value,
use the closest value that makes sense — preferring one **divisible by 4** —
and only fall back to a finer value when the snapped one visibly breaks the
render. This applies to raw CSS geometry too (SVG `x`/`y`/`width`/`height`/`rx`
in viewBox units), not just spacing tokens.

> **Worked example (Checkbox indeterminate dash, decided with the user):** the
> DS "Minus" glyph, mapped into cx's 64-unit icon viewBox, computes to
> `x 10.133 · y 28.8 · w 43.733 · h 6.4 · rx 3.2`. Snapped: `x 12 · w 40` (=
> cx's own rect, left untouched), `y 28 · h 8` (centered bar, 28 + 8/2 = 32),
> `rx 4` (round caps). Only `rx` needed writing — the fractions would have
> added five magic numbers to buy sub-half-pixel fidelity.

### Compare DS icons against the cx DEFAULT glyphs — override when they differ (HARD RULE)

Many cx widgets **auto-render a default icon** you never pass — a glyph baked into the
widget prototype (e.g. `DateField`/`DateTimeField` render a left `icon="calendar"` via
`DateTimeField.prototype.icon`; fields render a `drop-down` chevron; the clear button a
`clear`). That default glyph is part of cx's **default superset (§6)**: it renders
whether or not the DS sanctions *that particular drawing*. So for every icon a widget
shows, **diff the cx default glyph against the DS icon** — don't assume a name match
(`calendar`) means the drawings match. Procedure:

1. **Find every glyph the widget renders by default** (grep the widget for `Icon`,
   `prototype.icon`, `*Icon from "../icons/…"`). Read cx's drawing from
   `node_modules/cx/src/widgets/icons/<name>.tsx`.
2. **Find the DS's icon** for that slot (drill the DS node; the field's left/right icon
   is usually a named icon instance) and **export it** with `download_assets`
   (`defaultFormat: "svg"`, read-only). Strip Figma export artifacts (the canvas
   `#F5F5F5` bg rect + frame path the exporter wraps around the glyph). **Canonical
   icon source: the DS "Icons" page (node `41:68`) — the full Feather set at 16px
   (`Calendar` `43:2871`, `Chevron down/left/right/up` `43:2885`–`2891`, `Chevrons …`
   `43:2893`–`2899`, …). Prefer exporting the glyph from there over pulling it off a
   component instance.**
3. **Compare the drawings.** If cx's default already matches the DS, **do nothing** —
   reuse the bundled glyph (registry-first, like the component catalog). If it
   **differs**, override.
4. **Override via `Icon.register("<name>", factory)`** in the project icon registry
   (`src/icons/`, one module per glyph, barrel imported once from `src/index.tsx`). A
   **non-default** `Icon.register` wins over cx's default registration **regardless of
   load order** (the registry's `unregisteredDefaultIcons` guard). The factory returns
   a React SVG — mirror cx's own icon files (`/** @jsxImportSource react */`). This works
   even when a widget imports the glyph *directly* (e.g. `Calendar.tsx`'s
   `import ForwardIcon`): `registerIcon` returns `props => renderIcon(name, props)`, a
   render-time lookup, so overriding by name still reaches it. **⚠️ SCOPE: the registry
   is GLOBAL and keyed by name — overriding a generic name (`drop-down`, `forward`,
   `check`) changes that glyph in EVERY widget that uses it, not just the one you are
   building. Overriding a component-specific name (`calendar`) is safe; overriding a
   generic one is an app-wide decision → confirm with the user first (like a §4 mod
   collision).**
5. **Swap the DS stroke/fill to `currentColor`** so the glyph inherits the text colour +
   light/dark mode (icons-inherit-currentColor, CONTEXT.md Q10) — never bake a hex. Keep
   the exported path VERBATIM: it is a designer-authored vector, so the §6 grid-snap
   rule (which targets author-*computed* geometry) does **not** apply — hand-snapping
   bézier control points would distort the glyph.

> **Worked example (DateField, node 43:2871).** cx's stock `calendar` glyph is a dense
> 32-grid drawing; the DS calendar icon is a clean single-stroke 16×16 outline
> (`stroke #050505 → currentColor`, width 1.6). Re-registered `"calendar"` with the DS
> vector in `src/icons/calendar.tsx` — component-specific name, safe. See the §8 entry.
>
> **Worked example (calendar header chevrons — GENERIC names, app-wide).** cx's filled
> `forward` (year `»`) + `drop-down` (month caret) differ from the DS Feather stroked
> chevrons (`43:2897` / `43:2885`). Re-registered both in `src/icons/` — but because the
> names are generic these override every dropdown/tree/menu/pagination caret app-wide,
> so it was confirmed with the user before shipping. See the §8 entry.

---

## 7. Not every Figma property is a CxJS prop (decision rule)

A Figma component property exists to serve **Figma's** authoring model — every
layer always renders, one master serves many states, instances are configured on a
canvas. Several such properties have a **more idiomatic CxJS expression** than a
passed-in prop. **Do not reflexively mirror every Figma component property as a
prop.** For each one, ask: *is this real consumer-facing API, or a Figma authoring
artifact that CxJS expresses natively?* If the latter, **drop the prop and use the
idiom** — and, because dropping a DS-defined property is a deviation, **propose it
and confirm with the user** (like a §4 mod collision), recording the reasoning in
the component's `model.ts` doc + the §8 log.

The test is **who owns the concept.** Figma rendering-mechanics → drop the prop;
genuine consumer intent (`text`, `icon`, `onClick`, menu `items`) → keep it as real
prop surface. Recurring drop-categories (examples, not exhaustive):

- **Layer-visibility booleans** (`show<Slot>`, e.g. `showIcon` / `showText`) —
  Figma needs them because the slot's layer always exists, so a boolean hides it.
  In CxJS the **content prop's presence is the signal**: pass the value to show it,
  omit it to hide it (a widget renders nothing for an undefined `icon`/`text`). The
  `show*` flag is a redundant second control → **drop it**, keep only the content
  prop (`icon={icon}`, no `show*` ternary, no `visible`).
- **Identity toggles** — a boolean that changes *what the component is*, not just
  its content. Figma reuses one master for two variants; in CxJS a prop that lets a
  component **stop being itself** is wrong. Model the other variant as a **separate
  component** → **drop the prop**.
- **Internal interaction state** exposed as a Figma variant/`State` (open/closed,
  pressed, expanded) — Figma can only show these as static variants. In CxJS they
  are **runtime state the component owns**, not consumer API: keep them in a
  `PrivateStore` (private sub-store) behind a local accessor, so consumers neither
  declare nor wire them. (PrivateStore pattern: [`cxjs/conventions.md`](cxjs/conventions.md).)

> **Worked example (Telco `Floating Button` → catalog `SplitButton`, all decided
> _with_ the user).** The DS master `818:1865` exposes `showIcon` / `showText` /
> `showDropdownButton` booleans + a `State` variant. **None became props:**
> - `showIcon` / `showText` → **layer-visibility**; dropped. The component takes
>   `icon` / `text` and passes them straight through (`<Button icon={icon}>` renders
>   nothing when undefined).
> - `showDropdownButton` → **identity toggle** (split button ↔ plain button);
>   dropped. A chevron-less floating button is a separate component (a `Button` with
>   floating-card styling), not a mode of `SplitButton`.
> - `State` (Idle / Hover Button / Hover Dropdown / Active Dropdown) → **internal
>   interaction state**; not a prop. Hover is CSS; the dropdown open/closed flag
>   lives in a `PrivateStore` as `$local.menuOpen`.
>
> Net prop surface: `icon` / `text` / `items` / `onClick` / `className` — consumer
> content + behaviour only. (The component was also renamed from the DS's "Floating
> Button" to the behavioural `SplitButton`: the DS node is a split button — two
> click targets — never a single-target "dropdown button".)

---

## 8. Findings log (per component, as mapped)

Running record of what specific DS nodes actually said and what it changed —
**records of applying §1–§5, not rules to copy.** Append a dated-ish entry per
component (Symptom → Cause → Resolution).

### Example entry — Telco `Button` (`24:19` → `28:5`)

- **Docs listed `Hollow`/`Outline` mods that don't exist.** The real DS `Mod` set
  is **Neutral · Primary · Subtle · Danger · Link Button**. A first pass built an
  `outline` mod from the bad table; it was removed once the node was read. → *Node
  is truth; tables get fixed to match.*
- **Mapping:** Neutral → default (no mod); Primary → `mod="primary"`; Danger →
  `mod="danger"`; Subtle → cx stock `hollow` reconciled to the DS, aliased as
  `mod="subtle"` (both names work); Link Button → `mod="link"` (new).
- **`Subtle` overlapped the stock `hollow` mod** — first built as a standalone mod
  without prompting → user flagged it → resolved via §4 path (a) + alias.
- **Primary/Danger text was wrong.** The global bridge set their text to
  `global/text` (dark); the DS Button uses `global/text-inverse` (white). Fixed in
  the button map (localized to the button, not the global bridge).
- **Hover/active reconciled to exact DS tokens** (cx shipped `color-mix()`
  approximations; the DS gives precise `*/background-hover|active` tokens).
- **Disabled is uniform across all mods** (`strong/background-alt` + `global/text-
  subtle`) — set on the base state map and re-asserted per mod (cx's disabled rule
  would otherwise inherit the mod's default bg).
- **Adjacent component sets exist** and are distinct future entries, not Button
  mods: `Floating Button`, `Inner Button` (under the same `24:19` "Buttons" page).

#### Reconciliation pass — app vs DS side-by-side (the visible diffs)

A later pass compared the rendered app Button against the DS frame `28:5` and
classified every visible difference (re-pulled `get_design_context` on `28:5`):

- **Neutral *idle* was the only real token fault.** The DS Neutral idle has **no
  solid border** — its resting look is the `cx/button/box-shadow` composite (DROP
  `elevation/30` + INNER `elevation/highlight`), which is exactly our `--shadow-30`
  token. The #15 layer had left idle with a solid `global-border` and no shadow.
  → **Fix:** `default: ( box-shadow: var(--shadow-30), border-color: transparent )`
  merged into `$cx-button-state-style-map` (border kept 1px-wide for unchanged box
  size; mods set their own idle box-shadow/border, so only Neutral is touched).
  Verified in compiled CSS (`.cxb-button{box-shadow:var(--shadow-30);border-color:#0000}`).
- **Everything else was already faithful:** all mod colors, hover/active bgs, the
  uniform disabled, hover box-shadow (`--shadow-40` = `elevation/40` + highlight),
  and all metrics (radius 8 / border 1 / padding 8 / font 13·500 / line-height 16).
- **The leading alert-triangle icon is a DS *placeholder glyph*, not part of the
  Button's identity** (`showIcon`/`showText` are toggles; `icon` defaults to a
  placeholder). The app correctly renders text-only; a single `icon="search"` demo
  was added to prove the slot (bundled cx glyph, `currentColor` — Q10). See the new
  **Placeholder content** principle in `CONTEXT.md`.
- **State columns & mod order in the Figma frame are a spec-sheet layout, not the
  component.** The showcase demos idle + disabled and was reordered to the DS mod
  order (Neutral · Subtle · Primary · Danger · Link); Hover/Active are token-verified,
  not faked statically.
- **cx default superset audited (§6, strict-strip chosen with the user).** Two
  genuine cx-added leaks absent from node `28:5` were **nulled**: `:active { top:
  1px }` (press dip → `top: 0`) and `:hover { border-color: color-mix(…hover-state-
  mix…) }` (faint tint on the transparent neutral border → `border-color:
  transparent`). Verified in compiled CSS (`.cxb-button:active{…top:0}`,
  `:hover{…border-color:#0000}`).
- **`transition` — first wrongly stripped, then corrected.** It was initially
  nulled (`transition: none`) on the reasoning "the DS frame is static." **Wrong:**
  the MCP only shows the static design; the DS **prototype** defines the motion. A
  REST API read (`reactions[].transition`) showed **Smart Animate · Ease Out ·
  300ms** on idle→hover for Neutral/Primary/Subtle/Link (Danger had none set →
  normalized to 300ms as prototype WIP). So `transition` was **restored** to
  `all var(--duration-base) var(--easing-standard)` (300ms ease-out, tokenized in
  `tailwind.css`/`_tokens.scss`). Verified: `.cxb-button{transition:all var(--duration-base) var(--easing-standard)}`.
  → *Lesson: never infer "no motion" from MCP silence; check the prototype (§6 ⚠️).*
- **Bucket-B `:focus` ring kept (a11y).** The DS prototype defines **no focus
  state** (only Idle/Hover/Active/Disabled; a designer comment on the file asks
  "focus state is missing?"), so cx's `--cx-theme-focus-box-shadow` stands
  un-reconciled. **Status: OPEN** — reconcile when the DS adds a focus spec, else
  accept the cx focus ring.
- **Disabled text color was a forgotten wrong token (not a cx leak).** The disabled
  state's `global/text-subtle` rendered too blue-grey: our light token was `#95999d`
  (the dark value, wrongly reused — token-migration issue 1.2). `get_variable_defs`
  on `28:5` (light) gave the real value **`#7a7a85`**; fixed the light
  `--color-global-text-subtle` (global change — every light subtle text, correct per
  the DS). Disabled fill/shadow were faithful (`strong/background-alt` = `#02020306`
  matches; `box-shadow: none`; `opacity: 1`; `pointer-events: none` is cx plumbing).
  → *Lesson: re-check token VALUES against the node, not just whether a token is
  wired — a stale value passes every structural audit.*
- **Omission leaks — disabled border ring + hollow focus bg (the §6 🛑 rule).** A
  full per-state/per-mod sweep of the compiled `.cxb-button*` rules found two cx
  defaults leaking where the DS defines nothing:
  - **`[disabled]` border:** had been set to the *fill* color (`strong/background-
    alt`, semi-transparent), which **stacks** over the same-color bg (border-box) →
    a darker 1px ring the DS doesn't have. Fixed to `border-color: transparent` (all
    6 disabled rules now `#0000`; uniform fill).
  - **`.cxm-hollow:focus` bg:** cx's stock `hollow` mod ships a `focus` map (from the
    list-item styles) setting `background-color: var(--cx-item-hover-background-color)`;
    `subtle` is aliased onto `hollow`, so it leaked. Added a `focus` key nulling bg +
    border to `transparent` (the standard focus ring stays).
  - **`.cxm-secondary`:** a cx stock mod with no DS equivalent, compiled with raw cx
    theme defaults. Left **unexposed** (only DS mods are supported), not reconciled.
  → *Lesson: omission ≠ none. Reconcile what the DS OMITS, not just what it shows;
  cx's base / `state-mix` / stock-mod defaults leak into every state & mod you don't
  explicitly null. Verify in compiled CSS per state AND per mod.*

### Telco `Accordion` (`680:1560` → `1244:2676` + `683:1642`)

- **Kind-3 (no CxJS widget).** Full `cx/widgets` inventory checked — there is no
  Accordion / Expander / Collapsible / Disclosure widget (Section exists but is a
  titled container, not collapsible). → built as a composed catalog component
  `components/accordion/`, mirroring the split-button pattern.
- **Two DS assets, two components.** The DS splits it into an **Accordion**
  container (`1244:2676` — a plain vertical stack, gap `space/40` = 16px, of
  independent rounded item cards) and an **Accordion Item** variant set
  (`683:1642`, `State = Collapsed | Expanded | Hover Collapsed | Hover Expanded`
  — re-checked; the set has four states, see the hover bullet below). Mapped 1:1 → `Accordion` (open
  `children` slot) + `AccordionItem` (`text` + `children`). The item's `Content`
  is a Figma **slot** → an open `children` slot, not an `items` array (§7, same as
  the split button's dropdown).
- **Expansion behaviour: independent, not single-open (decided with the user).**
  The DS doesn't encode single-open; each item toggles only itself. So the
  container holds no state and each item owns a private `$local.expanded`
  (`PrivateStore`) — the split-button internal-state precedent, no cross-item
  coordination.
- **`State` is interaction state, not a prop** (§7). Dropped from the prop surface
  exactly like the split button's `show*` booleans; lives in the sub-store.
- **Header semantics reconciled (§6 structure-vs-semantics).** The DS marks the
  *entire* item — including the Content — as one `<button>`, which is invalid once
  the body holds interactive content (the DS examples put `Tag`s in it). Resolved:
  only the **header row** is the control; the content is a sibling region inside
  the card, hidden when collapsed (no stray tab stops; matches the two discrete DS
  states) — originally via `visible` DOM-removal, now via `visibility: hidden` when
  collapsed (see the open/close animation bullet). The control is a
  `<div role="button">`
  (`tabIndex` + `aria-expanded` + Enter/Space `onKeyDown`), **not** a raw `<button>`
  element — house style is the cx `Button` widget or a `<div onClick>` when the
  Button theme would fight the layout (see cxjs/conventions.md).
- **🛑 Token gap — `strong/border` is not in our layer. OPEN.** The item border
  binds DS `strong/border` (#e4e4e7), absent from issue #5's output. Its **light**
  value equals `global/border` (#e4e4e7) but its **dark** value is unknown — per
  the css-conventions missing-token policy (mode-dependent color → never fabricate
  the dark value) we did **not** invent it. Provisionally using the existing
  `global/border` token and flagging: confirm whether `strong/border` is the same
  physical variable as `global/border` or has a distinct dark value, in the token
  pass (issue #5/#15). → *Same lesson as the Button disabled-text value: verify the
  token VALUE/identity against the node, don't assume two same-light-value tokens
  are one.*
- **Chevron rotation is prototype motion (§6 ⚠️).** The static `Closed`/`Expanded`
  variants both render a *down* chevron; rotation, if any, is Smart-Animate motion
  invisible to the MCP. Implemented rotate-180°-on-expand with the DS prototype
  timing tokens (`--duration-base`/`--easing-standard`) — the same treatment given
  the split-button chevron — rather than reading "no rotation" from the still.
- **Hover state — corrected on re-check (was wrongly recorded as "no hover").**
  An earlier pass read the set as two states (`Closed`/`Expanded`) and the SCSS
  claimed "the DS has no hover state". Re-inspecting the node shows **four**
  states: `Collapsed` / `Expanded` / `Hover Collapsed` (`4511:777`) / `Hover
  Expanded` (`4511:783`). Both hover variants set the **whole item card's**
  background to `strong/background-hover` (`#02020309` light / `#fcfcfd0d` dark —
  the token IS in our layer). In the expanded state the hover tint **replaces**
  the `strong/background` (#fafafa) fill, not layers over it (the node carries
  only the hover fill). → Implemented as `.accordionitem:hover` (after `&.expanded`
  so it wins on an expanded+hovered card by source order), animated by the existing
  `background-color` transition. The Tailwind twin mirrors it with
  `hover:bg-strong-background-hover` + `[&.expanded:hover]:bg-strong-background-hover`
  (explicit specificity since Tailwind variant order isn't source-order). *Lesson:
  the §6 "drill the node, don't trust the recorded variant list" rule applies to
  one's OWN prior findings too — the state list had been under-counted.*
- **Focus: `:focus-visible` ring via `--cx-theme-focus-box-shadow`.** The header is
  custom markup (native `<button>`), so there's no cx widget superset to strip. The
  DS defines no focus state (same gap as Button §8) → applied the cx theme focus
  ring on `:focus-visible` (keyboard-only). **Same OPEN focus item as Button.**
- **Verified live** (dev-browser, *pre-animation build*): click toggles
  `aria-expanded` false→true, the chevron computed transform becomes
  `matrix(-1,0,0,-1,0,0)` (= rotate 180°), and the expanded card bg resolves to
  `rgb(250,250,250)` = `strong/background` (#fafafa). The body then *entered/left
  the DOM*; that step changed with the animation below (now mounted + `visibility`)
  and is **pending fresh live re-verification**.
- **Open/close animation (added later; supersedes the `visible` DOM-removal).**
  Two techniques were tried:
  - *Grid-rows `0fr→1fr` trick* (first attempt). Works, broadly supported (Chrome
    107+/FF 66+/Safari 16+), but **clips padding** if the padding sits on the
    animating `overflow: hidden` item — that gave a stuck 8px sliver closed + a
    clipped-open height until the structure became 3-level (grid → clip → padded
    body). Verified live (closed 0 → open full). The **Tailwind twin still uses
    this** (`grid-rows-[0fr]` + `group-[.expanded]/accordionitem:grid-rows-[1fr]` —
    more arbitrary-variant noise, reinforcing the "why we don't ship Tailwind here"
    finding).
  - *`@starting-style` + `display: none`* (tried, **rejected — stutters**). Toggled
    `display: none ↔ block` with `allow-discrete` + `@starting-style { height: 0 }`,
    animating `height: 0 ↔ auto`. Single element and free a11y removal, BUT visibly
    janky: frame-sampling the expand showed height **stuck at 8px for ~70ms**
    (flat 2→68ms) before moving. Cause: `display: none` keeps the body out of the
    layout tree, so opening pays a from-scratch layout + the `@starting-style`
    two-pass recalc before the transition can start (~4 dropped frames). The 8px
    floor was the padding rendering instantly. The `display:none`→relayout is
    inherent to `@starting-style` entry, so it can't be both display-toggled and
    smooth.
  - *`interpolate-size` height auto, element kept laid out* (**shipped on the SCSS
    accordion**). Drop `display: none`/`@starting-style`; the `.accordionitem_content`
    stays in layout and animates `height: 0 ↔ auto` (auto interpolatable via
    `interpolate-size: allow-keywords` on the item) plus `padding-bottom: 0 ↔ space/20`
    for a true-0 collapse, with `visibility: hidden ↔ visible` for tab-order/a11y.
    **Single element, no wrapper, and smooth** — frame-sampling showed height moving
    by ~20ms from a true 0 with no stall (expand) and a clean 32→0 descent
    (collapse). **Caveat:** `interpolate-size` is Chromium-led; where a browser
    lacks it the open/close **snaps** (function still fine). The grid trick animates
    everywhere, so the **Tailwind twin keeps the grid trick** — and the two now
    differ by technique on purpose (one more entry in the "why we don't ship
    Tailwind here" column: the twin can't cleanly express `interpolate-size`/auto
    without yet more arbitrary-value noise).
- **Tailwind-only twin built, then rejected (decided with the user).** We built a
  zero-SCSS variant (`components/accordion-tailwind/`) to test how far Tailwind v4
  carries a stateful + animated + composed component. It *works* — and it corrected
  the css-conventions doc (reactive state, pseudo-classes, group/peer descendant
  rules, and motion tokens are all cleanly expressible as utilities; custom-property
  refs like `shadow-(--cx-theme-focus-box-shadow)` are token references, not
  Forbidden #2 raw literals). But the **SCSS/BEM version is the better build for
  this codebase**, for three concrete reasons:
  1. **cx's `class` prop fights utility-first.** cx's reactive `class` map can't
     cleanly take a static utility string *and* a reactive toggle, so the card
     collapses into a `class={{ "…10 utilities…": true, expanded: $local.expanded }}`
     shape — the worst of both worlds. Plain React (`className={cn("…", expanded && "…")}`)
     wouldn't have this; cx does. This is the deciding factor.
  2. **Arbitrary-variant strings don't read.** `group-[.expanded]/accordionitem:rotate-180`
     and `focus-visible:shadow-(--cx-theme-focus-box-shadow)` are correct and allowed,
     but must be mentally compiled; the SCSS equivalents (`.accordionitem.expanded
     &_chevron { … }`) are plain CSS read at a glance. The cost grows with the
     element's state/relationship logic.
  3. **This repo's job is documenting DS mappings.** The SCSS file's named elements
     + per-element comments tie each rule to its DS node and §6 reasoning; the
     utility version has nowhere natural for that documentation to live.
  Tailwind-only would win in a plain-React DS with a `cn()` helper, or for a small
  static/stateless leaf — so this verdict is partly a verdict on **cx**, not on
  Tailwind. The `accordion-tailwind/` folder is kept only as the reference demo for
  this finding and can be removed once the lesson is recorded here.

### Telco `Tabbar` (`15:30` → tabs `9:25` / `4826:10914`, containers `9:43` / `4826:10888`)

- **Kind: catalog CONTAINER wrapping cx `Tab` widgets (built with the user).** cx
  ships a real `Tab` widget (`nav/Tab`, `Widget.alias("tab")`) — each tab shares a
  `value` bind and writes its own `tab` value on click, giving active-detection +
  a11y for free — but there is no cx container widget. So the mapping is a thin
  catalog `components/tabbar/` (a flex strip, open `children` slot, `role="tablist"`)
  + cx `Tab`s inside. The tab styling is reconciled onto the cx `Tab` widget
  globally (`theme/maps/tab.scss`); the container styling is the component's own
  BEM (`components/tabbar/index.scss`). Registry-first (like the form widgets): use
  the cx widget that exists, don't rebuild it (contrast Pagination, where the cx
  widget couldn't produce the DS behaviour so it WAS rebuilt).
- **The DS `Mod` axis reshapes BOTH the container AND its tabs** (corrected — an
  earlier pass wrongly claimed the tab was identical in both mods). The DS pairs
  each container mod with its own tab component: "Tab" (`9:25`) for Default and
  "Secondary Tab" (`4826:10914`) for Secondary Navigation. The two tabs are
  identical EXCEPT corner rounding (verified on the nodes, not the docs):
  - `mod="default"` (DS "Default") → segmented pill. Container: `strong/background-indent`
    fill, all corners `radius/sm` (10), `space/05` (2) inset padding. Tab: all four
    corners `radius/xs` (8) rounded (the shared base tab style).
  - `mod="secondary"` (DS "Secondary Navigation") → folder. Container: same fill,
    only the TOP corners rounded, no padding. Tab: **folder shape** — top corners
    only, flat bottom — exposed as a real cx Tab `mod` named `secondary` in
    `theme/maps/tab.scss` (`$cx-tab-mods` merge), applied via `mod="secondary"` on
    each `<Tab>`. So a Secondary Navigation tabbar sets `mod="secondary"` on BOTH
    the `Tabbar` container and each `Tab`. (NOT a `.tabbar.cxm-secondary .cxb-tab`
    descendant override — DS variants are widget mods; see css-conventions §"Adding
    a widget mod".)
- **cx's stock `classic` / `line` Tab mods have NO DS equivalent → left UNEXPOSED**
  (§6): they still compile (`.cxm-classic`/`.cxm-line`) but `Tabbar` never passes a
  `shape`/`mod`, so they're inert. Only the DS-mapped base tab style ships.
- **All four interactive states are DS-specced — NO designer escalation (P6).**
  Unlike Button (which omits hover+focus), the DS Tabbar defines Idle / Hover /
  Active / **Focus** (the 4th `State4` symbol = the DS teal "Focus ring" token).
  Reconciled onto cx Tab's compiled keys (`default` / `hover` / `cursor`=`:focus` /
  `selected`=`.cxs-active` / `selected-cursor`=`.cxs-active:focus`):
  - Idle → transparent; text `global/text` (dark), Inter Medium 13/16, radius 8,
    padding 8/12, 1px transparent border (constant box).
  - Hover → `strong/background-hover` fill.
  - Active → `strong/background` (white) + `elevation/30` shadow (= `--shadow-30`,
    the SAME composite as the Button neutral idle).
  - Focus → DS teal ring (`1px surface gap + 2px global/text-accent`); keyboard-only
    in practice because cx Tab calls `preventFocus` on mousedown.
- **§6 omission leaks found in the compiled CSS + nulled (the 🛑 rule in action).**
  cx Tab extends `$cx-list-item`, whose defaults leaked into every state I only
  partly set. Caught by grepping the compiled `.cxb-tab*` rules, per state:
  - `.cxb-tab:focus` leaked `background-color: var(--cx-item-active-background-color)`
    → nulled to `transparent` (focusing an idle tab must not fill it; only the ring).
  - `.cxb-tab.cxs-active` leaked `color: var(--cx-theme-primary-text-color)` +
    `font-weight: var(--cx-button-font-weight)` → reset to `global/text` + medium
    (the DS active tab keeps the SAME dark text/weight as idle, not primary-colored).
  - `.cxb-tab.cxs-active:focus` leaked a `color-mix` primary fill + primary text
    (and, being most specific, overrode the white/dark `selected`) → re-stated
    `strong/background` + `global/text` alongside the ring+elevation shadow.
  → *Lesson: same as Button — enumerate cx's COMPLETE surface from the compiled CSS
  and null what the DS omits, per state; a widget that extends list-item inherits a
  lot of `selected`/`cursor` styling you never asked for.*
- **Motion:** used `transition: all var(--duration-base) var(--easing-standard)` —
  the same motion-token treatment as Button/Pagination/Accordion. The DS prototype
  timing was NOT independently pulled via the REST API here (§6 ⚠️); the codebase
  default is applied. Flag if a precise Tabbar prototype timing is needed.
- **Container `overflow`:** the DS container is `overflow-clip`, but that would clip
  the tab's 2px teal focus ring (a box-shadow extending past the edge), swallowing
  the a11y affordance → left `visible` (nothing else overflows; tabs are inset).
- **Folder active tab drops its elevation (deviation from the DS tab node).** The DS
  "Secondary Tab" Active carries the same symmetric `elevation/30` halo as the pill,
  but rendered as an attached folder tab that halo paints a shadow line along the
  flat bottom that reads as a border between tab and panel. The `secondary` mod
  nulls it (`selected` → `box-shadow: none`; `selected-cursor` → focus ring alone).
  Per-user aesthetic call, not from the node.
- **⚠️ MISSING DS DESIGN — tabbar + content-panel combination.** The DS "Tabbar"
  node (`15:30`) defines ONLY the tab strip. There is **no DS frame showing the
  Tabbar attached to a content region** — how the active folder tab merges into the
  panel, whether the panel has a top border, the seam treatment, panel padding, etc.
  The showcase's content panels (both Default and Secondary) and the folder→panel
  merge (flush stacking, panel top-border removed, active-tab shadow dropped) are a
  reasonable INVENTION, not DS-specced. **If/when the DS ships a tabbar-with-content
  layout, re-verify the merge against it** and route any conflict to the designer
  (Marko Sikirica). Same gap applies to the Default example's separate content card.
- **Build-verified** (`vite build` green; reconciled `.cxb-tab*` rules confirmed in
  the compiled CSS per state, incl. the `.cxm-secondary` mod). Not yet
  browser-verified live (per `no-self-browser-verify`).

### Telco `Checkbox` (`61:62`, page "Form Elements")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps directly to the CxJS
  `Checkbox`, so it follows the **Button** model, not Accordion/Split-Button:
  **no `components/checkbox/` folder.** The DS look is achieved entirely by
  reconciling the widget's `$cx-checkbox-state-style-map` in
  `src/theme/maps/checkbox.scss` (registered in `theme/maps/index.scss`), then
  using `<Checkbox value=… text=… disabled />` directly in the showcase. Variants
  are props, never per-instance CSS.
- **Variant set = Value × State, SIX variants** (`Selected`/`Unselected`/
  `Indeterminate` × `Default`/`Disabled`) — **re-verified on the node 2026-07-14.**
  The 2026-07 DS update ADDED `Value=Indeterminate` (`4754:722` default,
  `4754:728` disabled — the disabled one is named "Desabled" [sic] in the DS, mind
  when searching); an earlier read of the node correctly found only four. The node
  still has **NO Hover, Focus, or Error** variant — the P6 a11y hover/focus
  defaults stand, gap already flagged to the designer. Drill path note: the file's
  page-list call only surfaces "Colors"; the real pages (incl. **Form Elements**
  `32:179`) appear once you call `get_metadata` on a stale/instance node id — it
  errors but dumps the full page list. Component sets live on `Form Elements`, not
  the `Examples` page (`0:1`, which is a layout page full of instances).
- **First consumer of the `cx-checkbox/*` component-token layer (issue #15).** The
  DS box binds `cx-checkbox/checked-background-color` (#51515c = `accent/background`,
  the checked fill), `cx-checkbox/checked-color` (the checkmark — the `CheckIcon`
  SVG is `fill: currentColor`, so it follows the box's `color`),
  `cx-checkbox/checked-border-color` (the **unselected** box border),
  `cx-checkbox/checkbox-size` (16), `radius/xxs` (4), `border/base` (1).
  All were already emitted as `--cx-checkbox-*` in `tailwind.css` (#15) but unread
  until now; they point at mode-reactive color tokens, so the checkbox is
  mode-reactive for free. `opacity/disabled` (50) was the one missing primitive →
  added as `--opacity-disabled: 0.5` / `$opacity-disabled` (mode-independent).
  **2026-07 DS update rebound two of these** (re-pulled `get_variable_defs`
  2026-07-14): `checked-color` #e4e4e7 (`global/border`) → **#fcfcfddf**
  (`overlay/background`), and `checked-border-color` #e4e4e7 → **#51515c**
  (`accent/background` — the unselected border is now the accent dark, not light
  grey). Both drifts were **absorbed by the token-layer var indirection** (the
  #15 resync already pointed `--cx-checkbox-checked-color` at
  `--color-overlay-background` and `--cx-checkbox-checked-border-color` at
  `--color-accent-background`) — zero map/override changes needed; the live
  render matched the updated node before this recheck.
- **§6 DS-subset strip — cx ships a superset the DS never defines.** Reconciled in
  the state map:
  - cx's `checked` = the checkmark glyph only, **no box fill** → DS fills the box
    (#51515c) via the `checked` key; `border-color` matched to the fill so no
    lighter 1px edge shows (omission ≠ none).
  - cx `:hover` tints the box border (`--cx-theme-border-color`) and `:focus`
    paints a hardcoded **blue** ring (`rgba(77,144,254,.8)`). The DS has neither
    variant → `hover` pins the border back to the idle DS border; `focus` replaces
    the blue with the cx theme ring (`--cx-theme-focus-box-shadow`), same a11y rule
    as Button. The non-native checkbox is focusable on the `.cxe-checkbox-input`
    span itself (`native=false`), so the map `focus` key reaches it — **no raw CSS
    needed**, the whole reconciliation fits in the map.
  - cx disabled recolors the box **beige** (#ebebe4) + grey text → DS disabled is
    just the normal look at 50% opacity. `disabled` nulls the beige + sets
    `opacity: var(--opacity-disabled)`; `disabled-checked` keeps the #51515c fill
    (then dimmed). cx already drops the **label** to `.5` opacity, so box + label
    dim evenly.
- **Verified live** (dev-browser, dev server). Computed styles: checked box
  `rgb(81,81,92)` (#51515c) fill + `rgb(228,228,231)` (#e4e4e7) checkmark, radius
  `4px`, size `16px`; unselected transparent + `#e4e4e7` border; disabled box
  `opacity: 0.5` with the beige stripped; all labels `rgb(5,5,5)` / Inter / 13px
  (= DS `global/text` + `cx-label`). Live binding toggles correctly and shows the
  theme focus ring. **Gotcha:** `vite preview` served a stale `dist` mid-rebuild
  and threw a minified `reading 'data'` at load — `vite dev` rendered cleanly. Use
  the dev server for live checks, not a preview of a just-rebuilt dist.
- **Indeterminate (third) state — originally ADDED beyond the DS on request; now
  DS-BACKED.** It was first built for the select-all pattern (a column header
  that's partial when only some rows are checked) when the node had no such
  variant; the 2026-07 DS update then added `Value=Indeterminate` (`4754:722`/
  `4754:728`), whose **"Minus" glyph is a horizontal dash — confirming the earlier
  user choice** (dash, not cx's square). It's now a §6 reconciliation against a
  real spec. cx renders it natively when `value == null` **and** `indeterminate`
  is set (`Checkbox.tsx:281-283`), drawing its `SquareIcon` (a filled `<rect>`).
  The box gets `.cxs-checked` for indeterminate too (`{ checked: check }`,
  `Checkbox.tsx:293`), so the `checked` map's #51515c fill + #fcfcfddf glyph
  colour apply **for free** — no new state-map keys, no new tokens
  (disabled+indeterminate rides on `disabled-checked`; DS disabled = the same 50%
  opacity dim). The two glyphs share the `.cxe-checkbox-input-check` class,
  differing only in SVG shape (`<rect>` vs the checkmark's `<path>`), so the dash
  is the **one sliver of raw CSS** this kind-1 widget needs:
  `.cxe-checkbox-input-check rect { y: 28px; height: 8px; rx: 4px }` reshapes the
  square into a centered round-capped bar and can't touch the checkmark. Values
  are **grid-snapped per the §6 snap rule** — the DS Minus computes to fractional
  viewBox coords (y 28.8, h 6.4, rx 3.2, x 10.133, w 43.733); snapped they land on
  y 28 / h 8 / rx 4 with cx's own x 12 / w 40 untouched. `rx: 4` (the DS round
  caps) is the only thing the DS variant added to the existing implementation. **Select-all wiring:** the header uses a two-way **`GetSet`** value bind
  (`Prop<T>` ⊇ `GetSet<T>`, `ui/Prop.ts`) — `get` = `expr(rows…)` → true/false/null,
  `set` writes all rows. A read-only `expr` alone would no-op on click, since the
  widget's `handleChange` does `instance.set("value", …)` (`Checkbox.tsx:236`). No
  controller, no sync loop. **Verified live:** 1–2 of 3 rows → header dash; all 3 →
  header check; none → empty; header click toggles all rows on/off.

### Telco `Radio button` (`110:274`, page "Form Elements")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps directly to the CxJS
  `Radio`, so it follows the **Button/Checkbox** model: **no `components/radio/`
  folder.** The DS look is achieved entirely by reconciling the widget's
  `$cx-radio-state-style-map` in `src/theme/maps/radio.scss` (registered in
  `theme/maps/index.scss`), then using `<Radio value=… option=… text=… disabled />`
  directly in the showcase. A radio is "selected" when its `option` equals its
  bound `value`; variants are props, never per-instance CSS.
- **Variant set = Value × State, FOUR variants** (`Selected`/`Unselected` ×
  `Default`/`Disabled`) — node `110:273`/`116:294`/`116:289`/`116:299`. The node has
  **NO Hover, Focus, Error, or Indeterminate** variant (radios don't have
  indeterminate at all) — confirmed on the node, so none are invented.
- **Consumer of the `cx-radio/*` component-token layer (issue #15).** The DS circle
  binds `cx-radio/checked-color` (#51515c = `accent/background`) to the **dot AND the
  selected ring**, and `cx-radio/checked-border-color` (#e4e4e7 = `global/border`) to
  the **resting/unselected ring only**, `border/base` (1). Reuses `--opacity-disabled`
  (0.5) added for the Checkbox; no new tokens.
  - **⚠️ TOKEN-NAME TRAP (mistake made & fixed 2026-06-25, see
    `figma-migration-pitfalls.md` P1).** First pass painted the selected ring #e4e4e7
    because the token is *named* `checked-border-color`. Wrong: the rendered node shows
    the **selected** ring is the dark #51515c (same as the dot), and #e4e4e7 is the
    **resting** ring. The token name is misleading; the render is truth. So `checked`
    sets `border-color: var(--cx-radio-checked-color)` (dark), `default` keeps
    `--cx-radio-checked-border-color` (light), and `checked-focus` re-asserts the dark
    ring so focus doesn't drop it back to light.
- **SIZE gotcha — do nothing.** `cx-radio/radio-size` (16) is a **dead token**: cx
  v26 derives the radio box size from `--cx-checkbox-size` (already 16px globally for
  the Checkbox), NOT from `--cx-radio-radio-size`. So the radio is 16px for free —
  the map touches no size. Verified live: `width/height = 16px`.
- **How the dot is drawn (≠ Checkbox).** cx renders the dot as
  `.cxe-radio-input:before`, an inner circle with `background-color: currentColor`
  (calc(100% − 6px), 3px margin), shown only on `.cxs-checked`. So colouring the dot
  is just setting `color` on the `checked` state — **no raw glyph CSS** (the Checkbox
  needed a raw `rect` reshape; the Radio needs none). The 1px DS ring is the box
  border itself. cx's `checked` map is empty, so the checked circle keeps the
  **transparent fill** (no box fill, ≠ Checkbox) but the DS **darkens the ring** to
  #51515c when selected, so `checked` sets `border-color` too (not just the dot
  `color`). The thin light gap between ring and dot is the transparent box bg showing.
- **§6 DS-subset strip — cx ships a superset the DS never defines.** Reconciled in
  the state map:
  - cx `:focus` paints a hardcoded **blue** ring (border + box-shadow,
    `rgba(77,144,254,.8)`). The DS has no focus variant → `focus` replaces the blue
    with the cx theme ring (`--cx-theme-focus-box-shadow`) and pins the border to the
    resting #e4e4e7, same a11y rule as Button/Checkbox. `checked-focus` re-asserts the
    dark #51515c ring (+ the theme shadow) so a focused *selected* radio keeps its dark
    ring instead of dropping to #e4e4e7. The non-native radio is focusable on the
    `.cxe-radio-input` span (`native=false`), so the map keys reach it — **no raw CSS**.
    (The native `.cxe-radio-radio:focus` blue shadow is on the hidden native element in
    non-native mode, so it never paints — same as the Checkbox, left as-is.)
  - cx tints the ring on `:hover` in the **themed** build (the stock `dist` has none,
    but cx-theme-variables adds `.cxe-radio-input:hover` → `--cx-theme-border-color`
    #e4e4e7). On a **selected** radio that tint out-ran the checked #51515c ring and
    washed it back to light — a bad hover state. Fix: `hover` pins the resting #e4e4e7,
    and `checked-hover` re-asserts #51515c (its `.cxe-radio-input.cxs-checked:hover`
    selector, 0,3,0, beats the plain `:hover` at 0,2,0). ⚠️ **hover is a DS gap** (no
    hover variant on the node) — flagged to the designer per P6; this is the neutral
    default. (The Checkbox does NOT need this — its checked border already wins on hover.)
  - cx disabled recolours the circle **beige** (#ebebe4) + grey dot/text → DS disabled
    is just the normal look at 50% opacity. `disabled` nulls the beige + sets
    `opacity: var(--opacity-disabled)`; `disabled-checked` re-asserts the #51515c dot
    colour — its selector (`.cxs-disabled > .cxe-radio-input.cxs-checked`, 0,3,0)
    out-specifies the grey `disabled` sets, so a disabled selected dot stays on-brand
    and merely dims. cx already drops the **label** to `.5`, so circle + label dim
    evenly.
- **Verified live** (dev-browser, dev server), diffed against the Figma render.
  Computed styles: 16px box, `50%` radius; unselected transparent fill +
  `rgb(228,228,231)` (#e4e4e7) 1px ring, dot `visibility: hidden`; selected ring AND
  dot both `rgb(81,81,92)` (#51515c), dot `visible`; disabled `opacity: 0.5` with the
  beige stripped, and disabled+selected ring + dot stay `rgb(81,81,92)`. Focus ring
  resolves to `color(srgb .318 .318 .361 / 0.4) 0 0 0 2px` (= #51515c @ 40%, the theme
  ring — **not** cx blue), `outline: none`. Live group is single-select (clicking Pro
  deselects Basic and vice-versa).
  `vite build` green. **Gotcha:** use `vite dev` for live checks — `vite preview`
  serves a stale `dist` mid-rebuild.

### Telco `Switch button` (`110:171`, page "Form Elements")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps directly to the CxJS
  `Switch` (Button/Checkbox/Radio model): **no `components/switch/` folder**. Used
  directly in the showcase; variants are props (`value`, `disabled`).
- **Variant set = Value × State, EIGHT variants** (`Selected`/`Unselected` ×
  `Default`/`Hover`/`Focus`/`Disabled`) — nodes `110:170`/`5398:10494`/`5399:10506`/
  `110:179` (Selected) and `110:172`/`5399:10518`/`5399:10524`/`110:185` (Unselected).
  NO Error or intermediate state (drilled **per-variant**, per the P1/P2 lesson).
  ⚠️ **Hover + Focus were added to the DS after the first pass** (the earlier "NO Hover,
  Focus — a11y-invented defaults, flagged to Marko" note is superseded — that gap is
  closed). Recheck 2026-08-03; the invented `color-mix` hover and the generic
  `--cx-theme-focus-box-shadow` ring were both replaced by the real DS values.
- **Colours/sizes need NO map — the `cx-switch/*` token layer (#15) covers them.**
  Unlike Checkbox/Radio, cx's `Switch` takes colours/sizes as **SCSS mixin args**
  (`$cx-default-switch-*`), and cx-theme-variables already bridges those to the
  `--cx-switch-*` vars #15 emits. So the token layer alone themes the widget:
  - `cx-switch/axis-background-color` #67676f (track/OFF, = `global/text-subtle`) **and**
    `cx-switch/range-background-color` #494950 (fill/ON, = `accent/background-active`) —
    the two **diverge**, so BOTH the knob sliding AND the track darkening signal on/off.
    (Values re-confirmed per-variant on `110:170`/`110:172` at the 2026-08-03 recheck;
    the older #7a7a85/#050505 pair is superseded. Disabled = same colours at 50% opacity.)
  - `cx-switch/handle-background-color` / `handle-border-color` #fcfcfddf
    (`overlay/background`) — the knob. `handle-size` 16 · `width` 32 · `axis-size` 20
    (track is 20 tall, knob 16 — knob sits inset).
- **§6 DS-subset strip — the ONLY thing `theme/maps/switch.scss` does.** cx's handle
  has its own state map `$cx-switch-handle-styles` (separate from the field map) with
  states the DS never defines:
  - cx `hover` adds a grey glow on the **knob** (`0 0 3px rgba(128,128,128,.5)`) →
    stripped; the DS hover variants leave the knob untouched (same fill, same per-state
    elevation as their own default). **DS hover is a track recolour, and BOTH states
    converge on one token:** `accent/background-hover` #595964 — OFF `.cxe-switch-axis`
    #67676f → #595964 (darkens), ON `.cxe-switch-range` #494950 → #595964 (lightens).
    Raw CSS (the track colour is a mixin arg, not a map slot); `.cxe-switch-axis` gets a
    200ms `background-color` transition to match the range. (Supersedes the earlier
    invented `color-mix` blend — the DS now specs this.)
  - cx `focus` paints a **blue** ring (`rgba(77,144,254,.8)`) on the knob → strip it
    (handle `box-shadow: none`). The DS Focus variants put the **"Focus ring" effect on
    the 32×20 pill frame**, not the knob — teal `global/text-accent` #0c7279 spread 2 over
    a white spread 1, i.e. the SAME ring the DS uses for Menu/Tab/List/Pagination. Raw
    CSS on the pill: `.cxb-switch:focus .cxe-switch-axis { box-shadow: 0 0 0 1px
    var(--color-surface-background), 0 0 0 2px var(--color-global-text-accent) }` —
    `surface-background` fills the 1px gap instead of the literal #FFFFFF so it stays
    right in dark mode. The track colour does NOT change on focus. (Supersedes the
    earlier generic `--cx-theme-focus-box-shadow` a11y default.)
  - cx `active` greys the knob on press (`rgb(220,220,220)`) → pin back to the idle
    #fcfcfddf knob (the DS still has no press variant).
  - cx `default` box-shadow = `var(--cx-switch-handle-box-shadow)`, a var #15 never
    emitted (the DS knob elevation is a drop-shadow + background-blur **Effect** with no
    scalar token) → set the no-op `none` rather than leave an invalid var. **The subtle
    DS knob shadow is intentionally not reproduced** until a shadow token exists (noted,
    not silently dropped). Conventions forbid hardcoding the px/rgba.
  - Disabled needs no key: cx already does `.cxb-switch.cxs-disabled { opacity: 0.5 }`,
    matching the DS "normal look at 50% opacity".
  - **Toggle slide kept** (cx's 200ms handle transition) — the slide is the switch's core
    affordance, not decorative motion; consistent with the Accordion keeping its
    open/close animation. (§6 strips motion the DS doesn't *imply*, not essential
    affordance.)
- **Token wiring** (`tailwind.css`, already resynced): `--cx-switch-axis-background-color`
  → `--color-global-text-subtle` (#67676f), `--cx-switch-range-background-color` →
  `--color-accent-background-active` (#494950), handle fill/border →
  `--color-overlay-background` (#fcfcfddf). Expected computed styles: OFF track
  `rgb(103,103,111)`, ON fill `rgb(73,73,80)`, height 20px; knob 16×16, `left: 0` (OFF) →
  slid right (ON), `box-shadow: none`; disabled `opacity: 0.5`; **hover** track
  `rgb(89,89,100)` in both states, knob unchanged; **focus** pill ring = 1px
  surface-background gap + 2px teal #0c7279, track colour unchanged.
  **Live dev-browser diff vs Figma pending** for the new hover/focus rules.

### Telco `Input Field` (`203:316`, page "Form Elements", section "Inputs")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps directly to CxJS
  `TextField` (Button/Checkbox/Radio/Switch model): **no `components/input/` folder**.
  `<TextField>` used directly in the showcase; variants are props (`disabled`,
  `readOnly`, `required`/`error`+`visited`). DS look lives in
  `src/theme/maps/input.scss`, registered in `theme/maps/index.scss`.
- **First DS component that actually defines Hover, Focus AND Error.** Unlike the
  toggles (which omit hover/focus → a11y defaults + designer flag), the six DS states
  are **reconciled to the real spec**, drilled **per-variant** (P1/P2): Idle `203:315`,
  Hover `1548:2462`, Focus `215:120`, Disabled `215:124`, Read-only `215:128`, Error
  `215:159`.
- **WHICH MAP — the shared std-field map, not the base input map.** `TextField.scss`
  reads `$cx-std-field-state-style-map` (its default `$state-style-map` arg), which is
  derived once at `Field.maps` load time
  (`cx-deep-map-merge($cx-input-state-style-map, ()) !default`). A late merge into the
  **base** `$cx-input-state-style-map` would NOT reach it (snapshot), so the map file
  merges the **derived** `$cx-std-field-state-style-map`. → **Collateral (intended):**
  that map is SHARED by the whole standard-field family — `NumberField`, `Select`,
  `LookupField`, `MonthField`, `ColorField`, `DateTimeField` — so they inherit this DS
  input look too. It is NOT the base map, so `Slider` / `Switch` / `Textarea` (which
  read `$cx-input-state-style-map` directly) are untouched. No other field widget is in
  the showcase, so there is no visible collateral to regress.
- **Consumer of the `cx-input/*` component-token layer (issue #15) — first text field.**
  Bound tokens confirmed on the render, not by name: `cx-input/background-color`
  **#02020300** (near-transparent — idle/focus/read-only fill), `cx-input/border-color`
  (= `global/border` #e4e4e7, idle border), `cx-input/border-width` 1, plus
  `cx-input/color` / `font-size` (text-md 13) / `line-height` (leading-sm 16).
  `radius/sm` **10px** is the border-radius (cx's default input radius differs → pinned
  on `default`).
- **Per-state DS bindings (render is truth; several token NAMES mislead, P1):**
  - **Hover** binds NO `cx-input/*` — it drops the border and paints `strong/background`
    (#fafafa) + the **elevation/30** composite (DROP `#02020313` + INNER highlight
    `#fcfcfdf2`) — i.e. exactly our **`--shadow-30`** token (same look as the Button
    neutral idle). Reconciled: `background-color: var(--color-strong-background)`,
    `box-shadow: var(--shadow-30)`, `border-color: transparent` (border kept 1px-WIDE so
    the box doesn't jitter — a 0-width hover border would shift layout; omission ≠ none).
  - **Focus** binds `global/text-accent` **#0f8c95** (teal) as the border. The token is
    *named* "text-accent" but the render shows it IS the focus border (P1). Reconciled:
    replace cx's hardcoded **blue** ring (border `rgba(77,144,254,.8)` + blue box-shadow)
    with the teal border and **NULL the ring**; box-shadow none so a focused-while-hovered
    field reads as the clean DS focus. ⚠️ **Focus fill is now UNIFORM** across the whole
    std-field family: the `focus:` bg is `strong/background` **#fafafa** (= the DS *Select*
    focus node 224:1155), a deliberate user decision overriding the DS *Input* focus node
    (which renders transparent) — consistency over per-node fidelity. Because the map is
    shared, TextField/NumberField/Select/LookupField/DateTime/… all get the same filled
    focus; LookupField's OPEN-dropdown state (block keeps `.cxs-focus`, input loses
    `:focus`) is the one case the map can't emit → kept as a scoped rule in
    `theme/overrides/lookupfield.scss`.
  - **Disabled** binds `strong/border` (#e4e4e7) + `opacity/disabled` **0.5**, applied to
    the WHOLE component (label + box). cx already dims each half to 0.5 on its own — input
    via cx-theme-variables' `:disabled { opacity: .5 }`, label via `.cxb-label.cxs-disabled
    { opacity: .5 }` (the `LabelsTopLayout` puts the DS "Label" in a SEPARATE table cell,
    NOT inside `.cxb-textfield`). So NO widget-level opacity rule is added — an early
    attempt at `.cxb-textfield.cxs-disabled { opacity }` **stacked** with the input's own
    0.5 → the input rendered at 0.25 while the label stayed 0.5 (caught live, removed).
    The `disabled` map key only nulls cx's stock **beige** fill (rgb(235,235,228)) + grey
    text back to the idle bg/text; `pointer-events: none` kept.
  - **Read-only** binds `global/border` (#e4e4e7) and is visually IDENTICAL to idle
    (transparent bg). cx has no stock read-only styling (inherits default) but readonly
    inputs still fire `:hover` — so a `read-only` map key pins the idle look; since cx
    emits `:read-only` AFTER `:hover` at equal specificity, it wins → a hovered read-only
    field stays flat. (Note: a `:disabled` input ALSO matches `:read-only`, but both
    resolve to the idle look here, so no conflict.)
  - **Error** binds `danger/border` **#e92626** (red) on a TRANSPARENT box. cx-theme-
    variables leaks a pink error fill (`background-color: color-mix(in oklch, danger 10%,
    bg)`) and a red focus glow (`error-focus`) → **stripped** (§6): `error` sets the red
    border + nulls the pink back to the idle transparent bg; `error-focus` re-asserts the
    red border (highest specificity → wins over the teal focus border) + nulls the glow.
    The DS Error frame also carries a raw unbound `opacity: 0.9` on the box — **not
    reproduced** (no token; conventions forbid a hardcoded 0.9; noted, not silently
    dropped), same policy as the un-tokened Switch knob shadow.
- **⚠️ A11Y NOTE — the DS focus is weak (flag to designer).** The DS focus is a **1px
  teal border with NO ring / box-shadow** — a low-contrast focus affordance on light
  backgrounds. Matched to the DS as specced (not swapped for the theme ring), but the
  gap is flagged to UI designer **Marko Sikirica**
  (https://codaxy.slack.com/archives/D1NJF4TS6) per pitfalls P6: hover/focus/error ARE
  defined here (no missing-state flag needed), but the focus treatment should be
  strengthened for a11y in the DS.
- **Verified live** (dev-browser, `vite dev`), diffed per-state vs the Figma render.
  Computed styles: **Idle** border `rgb(228,228,231)` (#e4e4e7), bg `rgba(2,2,3,0)`,
  radius 10px, box-shadow none, font 13px / line-height 16px; **Hover** bg
  `rgb(250,250,250)` (#fafafa), border transparent, box-shadow = the shadow-30 composite
  (`rgba(2,2,3,.075) 0 0 2px 1px, rgba(252,252,253,.95) 0 0 0 1px inset`); **Focus**
  border `rgb(15,140,149)` (#0f8c95), bg transparent, box-shadow none, outline none;
  **Disabled** idle look at effective opacity 0.5 (label + input uniform, beige stripped);
  **Read-only** idle look (#e4e4e7 border, transparent, flat on hover); **Error**
  `.cxs-error` border `rgb(233,38,38)` (#e92626), bg transparent (pink stripped), no ring,
  inline "…error" message via `validationMode="help"`. `vite build` green.
  **Gotchas:** (1) an unbound literal `value=` doesn't reliably raise `.cxs-error` from
  `required` alone — use the `error` prop (+ `visited`) to force the static Error demo.
  (2) CDP `:hover` releases between the hover action and the read, so hover reads flap
  idle↔hover — trust the frame that catches it + the compiled rule; `:focus` needs the
  window to hold OS focus. (3) Static gallery shows only the prop-driven states (Idle,
  Disabled, Read-only, Error); Hover/Focus are interaction states → demonstrated in the
  live/bound section (per user request, the static Hover/Focus cells were removed).
- **🛑 PADDING WAS NEVER RECONCILED — found 2026-07-16, user-reported.** The `default`
  map only ever touched `background-color`/`border-color`/`border-width`/`border-radius`/
  `box-shadow` — `padding` was never in the merge, so cx's OWN unreconciled default
  (`$cx-default-input-padding` = 5px, `Field.variables.scss`) stood. Effect: the value
  text sat at `border(1) + padding(5) = 6px` from the box edge, while the DS field
  label (`cx-label-padding-x`, 8px) sits at 8px — a visible ~2px rightward label/value
  misalignment, reported by the user against a Figma screenshot showing label and
  input NOT sharing a left edge.
- **DS math (both Input Field `203:315` and Select Field `224:1162`, which share this
  map) resolve to the SAME total: 9px.** Input Field: border(1) + Field-wrapper
  `space/05`(2) + Value-inner `space/15`(6) = 9. Select Field: border(1) + Field
  `space/10`-left(4) + Value-inner `space/10`(4) = 9. Since cx applies border AND
  padding on the SAME element (`.cxe-textfield-input`), not nested divs like the DS,
  padding alone must supply `9 - border(1) = 8px` to land on the DS's 9px — which also
  matches the Label's own 8px offset (near-1px difference vs the value text is the DS's
  own inherent, intentional gap — confirmed by the Label finding above, not a bug).
  Added `--cx-input-padding: 8px` (`tailwind.css`) and wired it as `padding` in the
  `default` state (`theme/maps/input.scss`) — shared map, so **Select Field/LookupField
  gets the same fix for free**.
  - **⚠️ SUPERSEDED 2026-07-21 — the custom shorthand was the WRONG lever.** This
    `--cx-input-padding` shorthand fixed only the box padding; cx's field-TOOL geometry
    (left icon / clear button) reads the NATIVE `--cx-input-padding-y`/`-x`, which stayed
    at cx's default → the DateField calendar icon rendered ~2px too far left. Replaced by
    reconciling `inputPaddingY`/`inputPaddingX` to 8px in `themePreset` (`src/index.tsx`),
    which drives box padding AND tools from the same native vars; the shorthand + its
    `padding:` map key + the `$cx-input-padding` `_tokens.scss` mirror were retired. See
    the DateField entry's LEFT-ICON POSITION finding for the full write-up + lesson.
- **Bonus: this also fixes an unrelated, previously unnoticed field-height gap.** The
  DS Input box height is 34px = border(2) + line-height(16) + padding-top/bottom
  (16 total, i.e. 8 each — matching the same 8px). At the old 5px padding, the
  rendered field computed to 28px tall, 6px short of the DS. Never flagged before
  because nothing had measured it against the DS frame height directly.

### Telco `Select Field` (`224:1125`, page "Form Elements", section "Inputs")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped — onto `LookupField`, NOT `Select`.**
  The seed table read "`Select` (or `LookupField` if searchable)". cx's `Select` renders
  a **native `<select>`**: its open list is OS-drawn and its multiselect is a native
  listbox — **neither can be styled** to match the DS. The DS specs a **custom overlay**
  ("Select Dropdown" `749:1704`) + **tag chips** ("Select Field Tag" `224:1243`), which
  only `LookupField` (styleable `Dropdown` + `List` + tags) can reproduce. **Decided WITH
  the user** (AskUserQuestion) → LookupField. No component folder; `<LookupField>` used
  directly in the showcase, variants via props (`disabled`/`readOnly`/`required`).
  Look lives in `src/theme/maps/lookupfield.scss` (registered in `theme/maps/index.scss`).
  **Named after the cx widget, NOT the DS name** (files `lookupfield.tsx`/`lookupfield.scss`,
  export `LookupFieldShowcase`, registry id `lookupfield`) — because cx ALSO ships a `Select`
  widget we are NOT using, so `select.*` would mislead. The DS name "Select Field" is kept only
  as the human-facing nav label / h1. See the naming rule in §2.
- **Variant set = the SAME six field states as the Input Field**, drilled per-variant
  (P1/P2): Idle `224:1162`, Hover `1548:2475`, Focus `224:1153`, Disabled `224:1144`,
  Read-only `224:1135`, Error `224:1126`. Every state binds **token-for-token identical**
  values to the Input Field (idle `cx-input/background-color` #02020300 + `global/border`
  #e4e4e7 + `radius/sm` 10; hover `strong/background` #fafafa + elevation/30 = `--shadow-30`;
  disabled `strong/border` + `opacity/disabled` 0.5; read-only `global/border`; error
  `danger/border` #e92626).
- **FIELD SHELL — inherited for free (ZERO rules).** LookupField reads the SHARED
  `$cx-std-field-state-style-map` (LookupField.scss:14), the same map the **Input Field**
  reconciled in `input.scss`. So the whole closed field shell (border/radius/fill + all
  five reconciled states) was already correct on first render — verified live (border
  `rgb(228,228,231)`/1px/radius 10, transparent fill, no shadow, error `rgb(233,38,38)`).
  The **chevron tool is ALSO already right**: cx renders `.cxe-lookupfield-tool`/`-icon` at
  `global/text` #050505, 16px — matching the DS "Chevron down" glyph, no rule needed.
- **The ONE field-shell delta — focus FILL.** The DS SELECT focus node (`224:1155`) fills
  `strong/background` #fafafa behind the teal (`global/text-accent` #0f8c95) border, where
  the DS INPUT focus is transparent — a genuine per-node DS difference (render is truth).
  Since Select shares the std map with Input, a **LookupField-scoped** raw rule adds the
  #fafafa fill on `:focus`/`.cxs-focus` so the Input's transparent focus is untouched.
  (Near-imperceptible — #fafafa vs transparent over the #f7f7f8 surface — but faithful.)
- **OVERLAY (`749:1704`) — one delta: the surface.** cx's `.cxb-dropdown` already had the
  DS `radius/sm` 10, `cx-dropdown/border-width` 0, and the elevation/50 drop+inner-highlight
  shadow (= `--shadow-50`, verified live). The DS surface is **translucent** `overlay/background`
  (#fcfcfddf light / #1b1c1de6 dark, an existing mode-reactive token) with the elevation/50
  **14px BACKGROUND_BLUR**; cx paints an opaque grey with no blur. Reconciled with a raw rule
  scoped to the LookupField dropdown (`.cxb-dropdown:has(> .cxe-lookupfield-dropdown)`):
  `background-color: var(--color-overlay-background)` + `backdrop-filter: blur(...)`. The
  blur radius `elevation/50/background blur` = 14 (read off the node) had **no token** (a
  box-shadow can't carry a backdrop blur — a pre-existing `tailwind.css` note flagged exactly
  this) → added `--elevation-50-background-blur: 14px` to `tailwind.css` + `_tokens.scss`
  (mode-independent scalar, per the missing-token policy). Scoped, not global — whether
  `overlay/background` should theme ALL dropdowns is a #15 token decision, out of scope here.
- **MULTISELECT TAG chip (`224:1249`) — reconciled via the tag state map.** Live, cx's
  `.cxe-lookupfield-tag` rendered wrong: `strong/background-indent` bg, a solid #e4e4e7
  border, radius **10**, no shadow. (Both the #15 `--cx-input-tag-background-color` and
  `--cx-input-tag-border-radius` tokens are **dead** here — cx's tag map reads
  `$cx-default-input-tag-*` = the theme radius/colour, like the P4 dead radio-size token.)
  The DS chip is `subtle/background` #fafafa, `radius/xs` **8**, `--shadow-30` (drop + inner
  highlight), and **no solid border** (its edge IS the inner-highlight → `border-color:
  transparent`, § omission ≠ none). Reconciled by merging `$cx-input-tag-state-style-map`
  `default` (bg/border-color/border-radius/box-shadow). Verified live: bg `rgb(250,250,250)`,
  radius 8, shadow-30, transparent border.
- **TAG-CLEAR hover (`224:1244`) — a DS-specced interaction.** The DS tag's only hover change
  is the clear (X) → a filled `accent/background` #51515c circle with a `global/text-inverse`
  #fafafa glyph. Raw rule `.cxe-lookupfield-tag:hover > .cxe-lookupfield-tag-clear` sets bg
  accent + `border-radius: 50%` + `color: inverse` (the svg is `currentColor`). Verified live.
- **OPTION ROWS = a DS GAP (P6) — cx defaults kept + flagged.** The "Select Dropdown" master
  (`749:1704`) is a search field + an **empty** option slot; the DS specs **no** option-row
  hover/selected style. So the cx `List` defaults stand (8px padding, accent selected fill,
  on-brand `#51515c`/`#e4e5e7` keyboard-cursor ring) and the gap is flagged to the designer.
- **🛑 BUT the selected-option TEXT was invisible in BOTH modes — fixed at the BRIDGE.** cx's
  themed list map (`cx-theme-variables/.../List.scss`) sets `selected: (background-color:
  var(--cx-theme-accent-color), color: var(--cx-theme-accent-text-color))`. The bridge
  (`src/index.tsx`) set `accentColor` but **not `accentTextColor`**, so the latter fell back
  to a default that resolved to the accent colour ITSELF → light-on-light (dark) / dark-on-dark
  (light) = **unreadable selected label**. Fixed at the correct layer: added
  `accentTextColor: "var(--color-global-text-inverse)"` to the preset (mirrors the existing
  `primaryTextColor`/`dangerTextColor`; text-inverse flips #fafafa↔#050505 by mode). Global
  fix (any accent-selected list), surfaced by Select. Verified live: selected option is
  `#51515c`+`#fafafa` (light) / `#e4e5e7`+`#050505` (dark) — legible both modes.
- **§6 superset strip:** overlay opaque grey → translucent `overlay/background`+blur; tag grey
  → `subtle/background`; tag solid grey border → transparent (shadow-30 edge). No cx motion to
  strip (the field/overlay carry no press/tint the DS omits beyond the above). The **query
  field** inside the overlay inherits the shared std map for free (transparent bg, #e4e4e7
  border, teal focus) — no rule.
- **Idle static demo:** cx shows the clear-X when a value is present, but the DS idle render
  shows the **chevron** (the X is `hidden` in the DS master) → the Idle cell uses `hideClear`
  to match the DS render. The bound/live fields keep the clear affordance.
- **Verified live** (dev-browser, `vite dev` on the FRESH server — three stale servers were
  running; confirmed the changes via computed styles on the right port), diffed per-state vs
  the Figma render in **BOTH light and dark**: field shell, chevron, focus fill #fafafa,
  translucent+blurred overlay, tag chips, tag-clear #51515c hover circle, and the
  selected-option contrast fix all confirmed. `vite build` green.
- **⚠️ FLAG TO THE DESIGNER — Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6),
  per pitfalls P6: (1) the DS **option-row** hover/selected states are unspecced (the Select
  Dropdown slot is empty) — cx on-brand defaults applied, need a DS spec; (2) the DS **focus**
  is a 1px teal border with **no ring** — the same weak a11y affordance already flagged for the
  Input Field (shared std map), carried here.
- **Minor, left as-is (noted):** tag padding is cx's 6px (DS pl `space/20` 8 / py `space/10` 4)
  — a ≤2px difference; overlay inner padding is cx's 0 + the query's 5px margin (DS
  `cx-dropdown/padding` 8) — both cosmetic and within the shared-field spacing already accepted
  for the Input Field.

### Telco `Slider` (`4872:11286`, page "Form Elements", section "Inputs")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped — onto `Slider`.** Clean 1:1, no name
  collision → files `slider.tsx`/`slider.scss`, export `SliderShowcase`, registry id `slider`.
  Look lives in `src/theme/maps/slider.scss` (registered in `theme/maps/index.scss`); no
  component folder, `<Slider>` used directly in the showcase.
- **Variant set = Mod (Standard · Range) × State (Default · Hover · Focus · Disabled)** — EIGHT
  symbols: Standard `4872:11285`/`5399:10556`/`5400:10599`/`4872:11292`, Range `4872:11287`/
  `5399:10589`/`5400:10603`/`5399:10594`, drilled per-symbol.
  ⚠️ **Hover + Focus were added to the DS after the first pass** (recheck 2026-08-03) — the
  earlier "NO Hover/Focus, a11y-invented defaults flagged to Marko" note is superseded, that
  gap is closed. Still no separate Active/press variant.
- **MOD IS NOT A CSS MOD — no §4 collision.** "Standard vs Range" is cx *usage*, not a `mod`
  class: cx renders ONE handle when you bind `value` (→ `to`, `showTo`; `from` stays hidden at
  `minValue`) and TWO handles when you bind `from`+`to` (both `showFrom`+`showTo`) — confirmed in
  `Slider.tsx:129-140`. So the showcase expresses the mods by binding, and Disabled via the
  `disabled` prop. No prompt was needed.
- **NOW in the #15 component-token layer.** The DS added a `cx-sliders/*` collection, so the
  2026-08-03 recheck moved slider OFF the `themePreset` bridge and into the static `--cx-slider-*`
  block in `tailwind.css` (keys added to `dsCoveredWidgetKeys` so `renderThemeVariables` can't
  re-emit over them) — the Switch/Checkbox/Radio pattern. **The slider was also RECOLOURED off the
  `positive/*` green** (the old preset mapping — track `strong/background-active`, fill+handle
  `positive/background`, border `positive/border` — is dead, and with it the #19864f-vs-#23be70
  green-drift note):
  - `cx-sliders/track-color` #e6e6e7 (`canvas/background`) → the TRACK
  - `cx-sliders/range-color` **and** `handle-color` #494950 (`accent/background-active`, the same
    fill the Switch ON track uses) → the FILL + the HANDLE
  - `cx-sliders/handle-border-color` #fafafa → the handle rim. ⚠️ **Ambiguous alias:** three
    semantics resolve to #fafafa in light mode (`subtle/background`, `strong/background`,
    `global/text-inverse`); wired to `subtle/background` because in dark it inverts coherently
    (dark knob `accent/background-active` #cbcbcd = light, rim #111213 = dark) whereas
    `strong/background` goes translucent-white and vanishes. **Light mode is identical either
    way — only dark differs; worth a designer confirm.**
  - `track-size` 6 · `handle-size` 16 · `border/base` 1 (cx defaults were 8/18) ·
    `opacity/disabled` → cx already does `.cxs-disabled{opacity:.5}`.
  - Elevation from the DS effect styles: `cx/sliders/box-shadow` = elevation/30,
    `cx/sliders/hover-box-shadow` = elevation/40. The earlier "no DS knob-shadow token →
    strip to none" strip is superseded — the tokens now exist. ⚠️ **Wired to the DROP-ONLY
    `--shadow-30-drop` / `--shadow-40-drop`** (added alongside the existing `-50-drop`),
    NOT the composites: in Figma the handle's 1px inside stroke paints OVER the effect's
    inset highlight, so the DS renders ONE light rim, while CSS stacks border + inset and
    renders TWO — the knob looked blurry. Pixel-measured on the Figma render (`4872:11285`,
    row 11): `#fafafa` 1px rim then a 14px `#494950` core; our first cut gave a 2px rim
    (`#fafafa` + `#f3f3f4`) and a 12px core. **General rule: any small element that has a
    1px light border AND a DS elevation effect wants the `-drop` variant.**
- **§6 strip is down to the handle's two interactive states** (cx-theme-variables already wires
  default/hover shadows + active to the vars):
  - `hover` — theme-variables swaps only the shadow. The DS ALSO recolours the knob to
    `accent/background-hover` #595964 (same hover fill as the Switch track) → added as a map key.
    Track + fill do NOT change on hover.
  - `focus` — theme-variables paints the generic `--cx-theme-focus-box-shadow`; the DS carries the
    "Focus ring" effect **on the handle** (teal `global/text-accent` #0c7279 spread 2 + white
    spread 1) and it REPLACES the elevation (the unfocused second handle in the Range Focus symbol
    keeps elevation/30). → `0 0 0 1px var(--color-surface-background), 0 0 0 2px
    var(--color-global-text-accent)`, the same ring as Switch/Menu/Tab/List/Pagination;
    `surface-background` fills the gap instead of the literal #FFFFFF for dark mode. Handle
    fill/border unchanged on focus.
  - `active` needs no key — theme-variables pins the pressed knob back to the handle vars, and the
    DS still has no press variant.
- **The old OVERRIDES-LAYER LEAK is moot.** It only bit because slider colours were absent from
  #15, so `renderThemeVariables` emitted cx's grey defaults into `--cx-slider-handle-color`, which
  the theme-variables `:focus`/`:active` rules then re-applied. With the vars now DS-correct in the
  static layer, those same rules resolve to the DS grey by themselves.
- **Verified live** (dev-browser, `vite dev`): Standard (one handle, fill from left), Range (two
  handles, fill between), disabled (50% opacity), focus ring on the handle — all confirmed. A real
  OS drag moved the Standard handle 40% → 83% (draggable confirmed). `vite build` green.
  ⚠️ That pass predates the 2026-08-03 recolour + hover/focus rewire — **live diff vs Figma pending
  again** (expected: track `rgb(230,230,231)`, fill/handle `rgb(73,73,80)` 16px, hover knob
  `rgb(89,89,100)` + elevation/40, focus = teal ring, no elevation).
- **DRAGGABILITY GOTCHA (bind, don't seed via `data`).** A literal `value={40}` is READ-ONLY → the
  handle can't move. Bind it AND seed the start value in one line: `value={{ bind: "$local.volume",
  defaultValue: 40 }}` (Range: `from`/`to` the same). Do NOT seed a `PrivateStore` via
  `data={{ $local: {…} }}` — `Restate.setItem` treats any write whose root key is in `data` as a
  two-way projection and calls `parentDataCheck()`, which RE-APPLIES the constant on every change,
  reverting the drag (`Restate.tsx:186-201`). `data` is for live outer-store projection, not for
  seeding writable local state.
- **KEYBOARD A11Y GAP — cx Slider ships NO arrow-key support → CLOSED via a wrapper.** The handle
  is focusable (tabIndex, gets our focus ring) but `Slider.tsx` has no `onKeyDown` (grepped) — no
  arrow/Home/End, contrary to the WAI-ARIA slider pattern. Focus ring without keyboard operation is
  half an a11y story (ties to P6). Not a theming fix, so added a reusable catalog component
  **`components/keyboard-slider/`** (`KeyboardSlider`) — a thin wrapper that renders the cx `Slider`
  inside an `onKeyDown` host and nudges the bound store value: ←/↓ −step, →/↑ +step, **Shift+arrow
  ±step×10**, Home/End → min/max, PageUp/Down ±step×10; Range clamps `from ≤ to`. Because it writes
  the SAME store path the handle drags, mouse + keyboard stay in sync. Optional `showValue` renders
  a live numeric readout (Standard: the value; Range: `from – to`) bound via `text={{ tpl }}`.
  Verified live: arrow ±1, Shift+arrow ±10 (40→50), Home→0/End→100, readout seeds from
  `defaultValue` and updates on every change. **Note:** values are taken in the object-bind form
  `{ bind, defaultValue }` (not a typed accessor) because the handler needs the raw path to
  read/write the store. ARIA (`role="slider"`, `aria-valuenow/min/max`) still not set by cx — a
  further a11y step, left OPEN.
- **⚠️ FLAG TO THE DESIGNER — Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6), per
  pitfalls P6: the DS Slider ships only Default + Disabled — **Hover and Focus are unspecced**. cx
  a11y-neutral defaults applied (theme focus ring on the handle; neutral hover with cx's grey glow
  stripped). Needs a DS hover/focus spec. **Plus the token drift above** — `positive/background`
  #23be70→#19864f wants an issue-#5 token re-sync so the green propagates to every positive
  consumer, not just the slider.

### Telco `Label` (`1823:9880`, page "Form Elements", section "Inputs")

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped — onto `Label`.** No component
  folder; `<Label>` used directly (Input/Select field labels via `LabelsTopLayout`,
  standalone in the Slider showcase). The look is driven by the `cx-label/*`
  component-token layer (`tailwind.css`/`_tokens.scss`, issue #15) — cx's `.cxb-label`
  has no per-mod state map to reconcile, just flat CSS vars — PLUS a
  `theme/maps/label.scss` + `theme/overrides/label.scss` pair added for the horizontal
  offset (see the LabelsTopLayout finding below).
- **Variant set = THREE mods** (Default / Compact / Form) — **drilled 2026-07-14,
  first time this node was actually opened.** `color` #67676f, `font-size` 13,
  `font-weight` 500, `font-family` Inter are IDENTICAL across all three mods. Only
  `padding`/`line-height` differ: Default = `space/05` (2px) padding-y, **no**
  padding-x, `font/line-height/md` (18px); Compact = no padding at all (same
  18px line-height, tighter box); Form = `cx-label/padding-y` 12px,
  `cx-label/padding-x` 8px, `cx-label/line-height` 24px.
- **🛑 FALSE ALARM, CORRECTED 2026-07-16.** A first pass (2026-07-14) assumed the
  `cx-label-*` tokens (12px/8px/24px) were the wrong mod, reasoning from the
  abstract Label component page alone ("Default looks tighter, must be what
  fields use") and shipped a change to `space/05`/no-px/18px — **without
  actually checking which mod the real Input/Select Field instances embed.**
  That shipped fix visibly broke label alignment (label no longer lined up with
  the field). Re-drilled `get_design_context` on the ACTUAL embedded instances
  (Input Field `203:315`, Select Field `224:1162`, not the standalone Label
  page): both explicitly bind `data-node-id="1777:4195"` — the **Form** mod —
  with `padding-y:12px`/`padding-x:8px`/`line-height:24px`. The frame math
  confirms it: Form's label-row height (12+24=36) + the input box (34) = the
  DS's actual 70px total frame height; Default's 2+18=20 does not add up. The
  ORIGINAL `cx-label-*` values were correct; reverted back to them.
- **Lesson: the "1:1 CxJS widget" convenience of Label bit here.** Because
  `<Label>` has no folder/showcase of its own and is only ever consumed
  *embedded* inside other components, "inspect the node" has to mean the
  **actual embedded instance**, not the standalone component-set page — the
  page shows all mods exist, but only `get_design_context` on the consuming
  frame shows which one is actually wired in.
- **Default/Compact mods have no consumer** in this catalog — confirmed, not
  assumed, now that Form is verified as what Input/Select/Slider all use.
- **🛑 HORIZONTAL OFFSET — the label was flush against the input's left border, not
  tilted right (user-reported 2026-07-16).** The DS field label sits `cx-label-padding-x`
  (8px, Form mod) to the RIGHT of the input's left border — it is NOT left-aligned with
  it. Two cx behaviors broke this: (1) `LabelsTopLayout` hardcodes `padding-left: 0` on
  the nested `.cxb-label` (`LabelsTopLayout.scss:52-54`), slamming the label flush; and
  (2) cx's base `.cxb-label` applies `cx-label-padding-x` to BOTH horizontal sides
  (`$cx-default-label-padding: <y> <x>`), so the 8px would also leak into standalone
  labels and `LabelsLeftLayout`, where the tilt is unwanted. The offset is a TOP-LABEL
  concern only, so it was split across the theming ladder:
  - **`theme/maps/label.scss`** (map layer, merges `$cx-label-state-style-map`): zero the
    base label's LEFT padding → `padding: <y> <x> <y> 0`. Default labels + LeftLayout get
    no stray indent. `$cx-label-state-style-map` reaches the maps layer via
    `@use "cx/src/maps"` (forwarded `form/maps.scss` → `widgets/maps.scss` →
    `cx/src/maps.scss`), same path `input.scss` uses for the std-field map.
  - **`theme/overrides/label.scss`** (overrides layer, raw CSS — a layout-mixin rule no
    `$cx-*` map carries): re-supply `padding-left: var(--cx-label-padding-x)` on
    `.cxe-labelstoplayout-label .cxb-label`. Equal specificity to both cx's strip and the
    zeroed base (0,2,0 / 0,1,0); wins by load order (overrides load LAST).
  - Verified in compiled CSS: base `.cxb-label` left = 0; top-layout re-adds 8px (last of
    the three equal rules wins); LeftLayout gets only cx's own `padding-right: 0`, nothing
    from us.
- **SIDE EFFECT — slider showcase standalone labels lost their 8px indent.** The Slider
  showcase uses standalone `<Label>` (not inside a layout — the `KeyboardSlider` wrapper
  nests the field so `LabelsTopLayout` can't reach it), so zeroing the base left padding
  shifts those labels ~8px left, flush with the slider track. No DS spec exists for slider
  labels (added for form consistency), so flush-left was accepted; revisit locally in the
  slider showcase if an indent is wanted there.
- **The earlier field-padding fix (`824fc03`) is a SEPARATE concern** — that reconciled the
  input's VALUE text inset to the DS ~9-10px (originally via `--cx-input-padding: 8px`, since
  superseded 2026-07-21 by the native `inputPaddingY`/`inputPaddingX` in `themePreset` — see
  the Input Field + DateField entries); it does not touch the label. Both were reported as
  "misalignment" but are independent (label position vs value inset).

### Telco `DateField` (`567:193` "Calendar" → master `588:1353`; **authoritative state frame "Primitives DateField" `570:412`**, day picker `579:1426`)

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps to cx `DateField` (a text
  input whose dropdown renders a cx `Calendar`). No `components/` folder; `<DateField>`
  used directly in the showcase, variants via props. **Widget/scope decided WITH the
  user:** the DS "DateField" master IS the calendar PANEL (the text field beside it is a
  reused Input Field instance); build cx `DateField` (input + dropdown), **single-date**
  now — the DS Range / Range-Disabled day states are token-reconciled but no range
  INTERACTION is wired (deferred with MonthField / DateTimeField).
- **Field shell inherited for FREE.** `DateField` reads the shared
  `$cx-std-field-state-style-map` already reconciled in `input.scss`, so the closed
  field (border / hover / focus / disabled / read-only / error) is DS-correct with zero
  new rules — same shared-map win as the Select Field.
- **🛑 LEFT-ICON POSITION — the calendar icon was ~2px too far left (user-reported,
  fixed 2026-07-21).** cx positions a field's left icon (and reserves the value text's
  left padding) from the NATIVE `--cx-input-padding-y` var (`tool-left = padding-y +
  border`), NOT from the custom `--cx-input-padding` shorthand the Input reconciliation
  had introduced. That shorthand only fed the box `padding`; `--cx-input-padding-y`
  stayed at cx `defaultPreset`'s **6px**, so the icon rendered at 6+1 = **7px** instead
  of the DS's **9px** (border 1 + Field space/05 2 + Icon pl space/15 6, DS Input node
  585:2371 → 203:315). Invisible until DateField because it is the **FIRST std field
  with a LEFT icon** — text-only Input/Select never exercised the left-tool calc.
  → **Fix (ladder rung 1):** reconcile the native cx vars in `themePreset`
  (`src/index.tsx`) — `inputPaddingX: "8px"`, `inputPaddingY: "8px"` — so box padding
  AND tool geometry both derive from the DS 8px and land at 9px. Field height unchanged
  (box padding was already 8px). **Cleanup:** the now-redundant `--cx-input-padding`
  shorthand was retired from `tailwind.css`, `theme/maps/input.scss` (its `padding:` key
  removed — box padding derives natively from `$cx-default-input-padding` = the two
  native vars), and the dead `$cx-input-padding` mirror in `_tokens.scss`. Verified:
  `vite build` clean, no `--cx-input-padding:` in compiled CSS, user-confirmed visually.
  → *Lesson: reconcile cx's NATIVE theme vars, not a parallel custom shorthand — cx's
  own geometry math reads the native ones. A shorthand that covers only the obvious
  surface (box padding) silently misses the derived surfaces (tool positions).*
- **Panel needs ZERO rules.** bg (`--cx-calendar-background-color` = surface-background),
  padding 12, header weight 400 come from the #15 `cx-calendar/*` tokens; radius
  (`--cx-theme-border-radius` = radius/sm 10) + text colour (`--cx-theme-text-color` =
  global/text) from the themePreset; and **border-width is 0 inside a dropdown**
  (`cx-theme-variables/overrides.scss` `.cxb-calendar.cxm-dropdown`). The DS
  `cx-calendar/border-width` 1 only applies to the STANDALONE calendar.
- **Day cells — §6 null the cx list-item SUPERSET** (`../maps/calendar.scss`). cx derives
  the day map from `$cx-list-item`: grey hover, BLUE cursor/selected tints, plus cx's
  Calendar GREEN "today". Reconciled to the DS: hover + keyboard cursor →
  `strong/background-indent`; selected → `strong/background-active`; today slot
  NEUTRALISED (nulled cx's green fill + its accent text colour + bold 700 — the real DS
  marker is a disc drawn in the overrides, see the Today bullet below); outside-month →
  `global/text` at `opacity/disabled` (not
  cx's 30% black). **Omission-leak sweep (compiled CSS) found three more:** selected day
  text was `--cx-theme-primary-text-color` (cx's inverse) → the DS "9" is BLACK
  (`global/text`), nulled; `hover`/`cursor` leaked `box-shadow: var(--cx-cursor-box-
  shadow)` → nulled to none. The DS hover/cursor also carry a **1px `strong/border-hover`
  border** (Hover state `579:1427`) — set via `border-color` on the `hover`/`cursor`/
  `hover-focus` map keys over a 1px TRANSPARENT `default` border (§6 no-op; box-sizing:
  border-box in overrides holds the 40px, no shift). Because cx applies the day `hover`
  map to `.cxe-calendar-header td:hover` too, the header nav buttons inherit the same
  fill + border for free (see the header bullet).
- **TODAY marker — added to the DS after the first pass; NOT a map slot.** The Day Picker
  set gained a `State=Today` variant (`5395:10464`): a **24px `global/text-accent` DISC**
  centred in the 40×40 cell with the day number in `global/text-inverse`. Two reasons it
  can't go in the day-state map: a map `background-color` fills the WHOLE 40px cell (the
  DS disc is 24px), and cx feeds the same `today` slot to
  `.cxe-calendar-year-option.cxs-active` (`Calendar.scss`) — a disc + inverse text there
  would break the year picker. Drawn instead on `tbody td.cxs-today::before` in
  `../overrides/calendar.scss`. **The legibility trick: `isolation: isolate` on the td +
  `z-index: -1` on the pseudo** — inside the td's own stacking context a negative-z child
  paints above the td background but BELOW its inline text, so the day number sits on the
  disc without wrapping it in an element cx never renders. `isolate` is mandatory; without
  it the -1 disc escapes and hides behind the panel background. The td `color` is set to
  `global/text-inverse` at a higher specificity than cx's `selected`/`outside` rules so
  today stays readable when it is also the selected day. 24px is untokenized → written
  directly per the §6 grid-snap rule (÷4), as with the 40px cell.
  **DS GAP flagged (P6):** the DS defines Today only in isolation — no Today+Hover,
  Today+Selected or Today+Disabled. Current behaviour: the cell keeps its normal state
  chrome (hover fill/border, selected fill + focus ring) and the disc stays on top.
- **Selected-day RING — FOCUS-scoped; box-shadow can't do it, used `outline`.** The DS
  ring is the "Focus ring" EFFECT — the resting Active state (`579:1444`) is fill-ONLY —
  so it is drawn on `.cxb-calendar:focus td.cxs-selected::after` (not unconditional). It
  was first a two-layer `box-shadow` in the map — rendered SOFT for two reasons: (1)
  box-shadow on cx's `<td>` table cell is fuzzy (a cell isn't a normal box), and (2) a
  box-shadow's outer edge is ALWAYS antialiased even at 0 blur, so a 1px-white + 1px-teal
  stack has two soft edges. Fix: nulled the map box-shadow and drew the ring on the
  `::after` (a normal box; cx sets the td `position: relative`) via `outline: 1px solid
  global/text-accent` + `outline-offset: 1px` (`../overrides/calendar.scss`). `outline`
  is hard-edged and follows the radius; the offset gap is TRANSPARENT → shows the panel
  behind it, so the DS's 1px inner gap tracks light/dark for free. In the dropdown the
  calendar auto-focuses when open, so a selected day shows the ring as expected. **Lesson:
  for a crisp DS ring, prefer `outline` over `box-shadow` — especially on table cells.**
- **Day-cell GEOMETRY is raw CSS** (`../overrides/calendar.scss`). cx hardcodes `td {
  width/line-height: 2em }` (~26px) in Calendar.scss — not a map slot. The DS cell is
  40×40 with a 2px gap. Sized in overrides: `td/th { width/height: 40px }` +
  `table { border-spacing: var(--cx-calendar-day-padding-x/y) }`. 40px is DS geometry
  with no token → written directly per the §6 grid-snap rule (÷4), documented.
- **Icon override — DS `calendar` glyph replaces cx's default (§6 icon-comparison).** cx
  `DateField` auto-renders a left `icon="calendar"` (`DateTimeField.prototype.icon`); its
  stock glyph is a dense 32-grid drawing, unlike the DS's clean stroked 16×16 outline
  (node `43:2871`, exported read-only). Re-registered `"calendar"` with the DS vector in
  `src/icons/calendar.tsx` (stroke → `currentColor`; path kept verbatim — designer
  vector, not author-computed geometry, so the snap rule doesn't apply). A **non-default**
  `Icon.register` wins over cx's default regardless of load order (registry's
  `unregisteredDefaultIcons` guard). This is the FIRST DS icon registered → created the
  project icon registry `src/icons/` (barrel imported once from `src/index.tsx`). New
  rule recorded in §6.
- **🛑 DESIGNER FLAG (P6) — selected-ring gap token.** The DS focus-ring effect specs a
  raw untokenized `#FFFFFF` for the 1px inner gap. Implemented as a transparent
  `outline-offset` gap (reads identically on the panel, mode-correct). Flag to **Marko
  Sikirica** to tokenize the ring/gap. Interactive states are otherwise covered (the DS
  DateField/day-picker DOES define hover + active; focus ring inherited from the field).
- **Header nav — theme-only, validated against the Chevron/Chevrons STATE nodes.** The DS
  "Calendar Header" (node `585:2529`) reads `‹ « Month/Year » ›`: single chevron = month
  step, double = year step. cx's header already resolves DS-correct for TEXT (weight 400
  via `--cx-calendar-header-font-weight`, colour `global/text`, size `--text-md` 13 = DS
  `day-font-size`, transparent bg). The only gap was the nav-BUTTON hover chrome: the DS
  Chevron/Chevrons **Hover** states (`584:2325` / `584:2345`) fill `strong/background-
  indent` + a 1px `strong/border-hover` border + `radius/sm`; the **Default** states
  (`584:2323` / `584:2343`) are transparent with no border. cx's header `td` has no
  radius/border, so its hover fill rendered as an un-rounded, borderless square. Fixed in
  `../overrides/calendar.scss`: header `td` gets `radius/sm` + a 1px TRANSPARENT default
  border (§6 no-op; `box-sizing:border-box` holds the 40px) that RECOLOURS to
  `strong/border-hover` on `:hover` (the fill already arrives via the day `hover` map,
  which Calendar.scss also applies to `.cxe-calendar-header td:hover`).
- **Header — two DS deviations locked in `Calendar.tsx`, ACCEPTED + flagged (user decision).**
  (1) ORDER: cx renders year-outer (`« ‹ M › »`); the DS is month-outer (`‹ « M » ›`) — the
  `<td>` order is fixed in the render. (2) MONTH NAME: cx renders `getMonthNames("long")` →
  "January"; the DS shows "Jan" (hardcoded format). Both accepted as-is and flagged to
  **Marko Sikirica**; neither is reconcilable via theming. **(The chevron GLYPHS are NOT
  locked — corrected below.)**
- **Header chevron ICONS — DS Feather glyphs override cx's, GLOBALLY (§6 icon-comparison).**
  ⚠️ **Corrected an earlier wrong claim** that the header chevrons "can't be swapped
  (direct imports, not registry lookups)." They CAN: `Calendar.tsx` imports `ForwardIcon`
  (year `»`) and `DropdownIcon` (month caret), but `registerIcon` returns
  `props => renderIcon(name, props)` — a **render-time registry lookup** — so a non-default
  `Icon.register("forward"/"drop-down", …)` wins (same `unregisteredDefaultIcons` guard as
  the `calendar` icon). Glyph comparison: cx's `forward`/`drop-down` are FILLED; the DS
  chevrons (canonical source = the DS **"Icons" page `41:68`**, the full Feather set at
  16px) are STROKED outlines → they differ → override. Registered `forward` → DS **Chevrons
  right** (`43:2897`, base points right; cx rotates 180° for prev-year) and `drop-down` → DS
  **Chevron down** (`43:2885`, base points down; cx rotates ±90° for month, and it is the
  down-caret every other dropdown expects) in `src/icons/forward.tsx` + `drop-down.tsx`
  (stroke → `currentColor`; paths + `stroke-width 1.6` verbatim). **These names are GENERIC
  — the override is app-wide** (`drop-down`: every dropdown/select/lookup/tree/menu/wheel/
  scroller caret; `forward`: Calendar + Pagination). The user chose global DS-Feather
  adoption; the registry is global so it can't be calendar-scoped without forking the
  widget. Verify the other affected widgets when convenient.
- **🛑 DARK hover border pending (P6 designer flag).** `strong/border-hover` was never in
  the #5/#15 export → added `--color-strong-border-hover` to `tailwind.css` (light
  `#0c0c0d1a`, read live from the node). The DS frame can't be flipped to dark, so the dark
  value is unknown → set to `transparent` in both dark blocks (hover border omitted in
  dark; the fill still shows). Flag to **Marko** to export dark `strong/border-hover`, then
  replace the `transparent`.
- **🛑 PROCESS ISSUE — day cells were first built from the MASTER render, not the
  "Primitives DateField" STATE frame (`570:412`).** That frame holds the authoritative
  per-state symbols: Day Picker (`579:1426` — Default `579:1422` / Hover `579:1427` /
  Active `579:1444` / Hidden `579:1446` / Disabled `579:1448` / Range `579:1466` /
  Range-Disabled `579:1468`), Chevron (`584:2324`), Chevrons (`584:2344`), Month&Year
  (`581:2315`), Day (`584:2320`). Drilling it AFTER the fact (user-directed) surfaced two
  day-cell deviations the assembled master render had hidden — reconciled below.
  **Rule: for a stateful widget, drill the dedicated Primitives STATE frame PER STATE; the
  assembled master render is NOT a substitute.** (MonthField primitives `568:410`,
  DateTimeField primitives `570:414` live on the same page for their future builds.)
- **RESOLVED (day cells, reconciled to `570:412` per the user's go-ahead):**
  (a) **Day HOVER border added.** The authoritative Hover state (`579:1427`) is fill
  `strong/background-indent` + a **1px `strong/border-hover` border** + `radius/sm`; the
  first pass (from the master render) had it fill-only. Added `border-color` to the day
  `hover`/`cursor`/`hover-focus` map keys over a 1px transparent `default` border — so the
  SAME map now styles day-cell hover AND (via cx's `.cxe-calendar-header td:hover`) the
  header nav-button hover, and the header override dropped its explicit hover rule.
  (b) **Selected RING scoped to focus.** The resting Active state (`579:1444`) is fill
  ONLY; the ring is the DS "Focus ring" EFFECT → moved from an unconditional
  `td.cxs-selected::after` to `.cxb-calendar:focus td.cxs-selected::after`
  (cx `selected-focus`). The dropdown auto-focuses the calendar when open, so a selected
  day still shows the ring in normal use.
- **NOT verified by me in-browser (per house rule).** Reconciliation verified in compiled
  CSS per state; the selected ring, 40px cells, DS icon, and day states were confirmed
  LIVE by the user. **Open (test-data only, not theming):** the showcase passes string
  dates (`"2026-01-09"`) parsed as UTC midnight → the field label can read one day off
  the highlighted day in non-UTC zones; switch demos to `Date` objects if it matters.

### Telco `MonthField` (`567:193` "Calendar" → master `572:599`; state set "Primitives MonthFIled" `568:410`)

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps to cx `MonthField` (a text
  input whose dropdown renders a cx `MonthPicker`) — the exact DateField/Calendar split.
  No `components/` folder; `<MonthField>` used directly in the showcase, variants via
  props. The DS "MonthField" master (`572:599`) IS the picker PANEL (year column ×
  3-month grid × quarter column); the field beside it is a reused Input Field instance.
  **Single-month scope** (mirrors DateField) — the DS `range` states are not wired.
- **Field shell + left icon inherited for FREE — ZERO field rules.** `MonthField` reads
  the shared `$cx-std-field-state-style-map` already reconciled in `input.scss`, and its
  left-icon default is `"calendar"` (`MonthField.prototype.icon`) — the SAME DS glyph
  already registered in `src/icons/calendar.tsx` for DateField. So the closed field
  (border/hover/focus/disabled/read-only/error + left calendar icon at the DS 9px) is
  correct with no new work. This file only themes the PANEL.
- **🛑 #15 TOKEN MISMAP — `monthPickerWidth` (DS CELL width 40) wired to cx's CONTAINER
  width.** The DS `cx-monthpicker/width` = 40 is the MONTH-cell width (the design context
  shows `w-[var(--cx-monthpicker/width,40px)]` on the Month cell), but issue #15 mapped
  it onto cx's `monthPickerWidth` → `$cx-default-monthpicker-width` (the CONTAINER width).
  So `.cxb-monthpicker` rendered **40px wide** and — with the dropdown's
  `firstChildDefinesWidth` — would collapse the whole panel to 40px. → **Fix:** override
  the container `width: max-content` (`../maps/monthpicker.scss`) to hug the grid; the
  40px CELL width is applied to the month `td` in `../overrides/monthpicker.scss` (§6
  grid-snap). **FLAG for the token pass (#15):** `monthPickerWidth` should carry the DS
  PANEL width, and there is no cx token for the DS cell width. (Also: `cx-monthpicker/
  cell-padding` 2 is the DS ROW gap, not the cell's 8px inner padding — cell sizing is
  handled by fixed `td/th` box sizes in overrides instead.)
- **Cells — §6 null the cx list-item SUPERSET** (`../maps/monthpicker.scss`). cx derives
  `$cx-monthpicker-cell-state-style-map` from `$cx-list-item` (same base as calendar day
  cells): grey hover, BLUE cursor, accent selected fill + inverse text. Reconciled to the
  DS state nodes (Year `570:417`/`1097:3388`/`1097:3386`, Month `570:420`/`1097:3400`/
  `1097:3402`, Quarter `570:425`/`1097:3396`/`1097:3398`):
  - **Text colours (render is truth):** MONTH `td` = `global/text-subtle` #67676f (grey,
    set on the cell `default`); YEAR + QUARTER `th` = `global/text-accent` #0c7279 (teal)
    — ALREADY correct via the #15 `cx-monthpicker/year-color` + `-quarter-color` tokens
    (both teal), so only the month colour is set here. (Both year and quarter are `<th>`;
    the year additionally carries `.cxe-monthpicker-year`.)
  - **Hover / cursor** → `strong/background-indent` fill, **NO border** (unlike the
    calendar day hover — the DS Month/Year/Quarter Hover nodes carry ONLY the fill). cx
    applies `hover` to `th:hover` too, so year/quarter share the fill for free.
  - **Three interaction states — Hover / Active / FOCUS, verified per node (user-caught
    2026-07-21).** The DS has THREE distinct cell states, not two: **Hover** (mouse, node
    1097:3400) = `strong/background-indent` fill, NO ring; **Active** (the selected value,
    node 1097:3402 month / 1097:3386 year) = `strong/background-active` fill, **NO ring**
    (the Active node carries no stroke — fill only); **Focus** (the keyboard-focused cell,
    node **5001:1356**) = the ACTIVE fill **PLUS** the teal "Focus ring" effect
    (`0 0 0 1px #fff, 0 0 0 2px global/text-accent`). Mapping to cx: Hover → `:hover`
    (../maps `hover`); Active → `.cxs-selected` (../maps `selected`, fill-only); **Focus →
    `.cxs-cursor`** (../overrides) — cx sets `.cxs-cursor` ONLY while the picker is focused
    (`showCursor = focused`) and moves it with the arrow keys, so the ring correctly
    FOLLOWS keyboard navigation rather than sitting statically on the selection.
    **⚠️ First-pass ERROR, corrected:** I initially put the ring on `:focus td.cxs-selected`
    and gave `.cxs-cursor` an indent (hover) fill — inverting Active vs Focus. Fixed: the
    cursor cell gets active fill + ring; selected is fill-only. (`.cxs-selected` is months
    only — cx never persists year/quarter selection — but `.cxs-cursor` covers td AND th,
    since keyboard nav visits the year + quarter columns too.)
  - **Ring technique** (`../overrides/monthpicker.scss`): `outline: 1px global/text-accent`
    + transparent `outline-offset: 1px` on a `::after` (crisp on a `<td>`, where box-shadow
    is fuzzy), same treatment + reasoning as the calendar ring. Rendered 1px for
    consistency with the calendar (DS is 2px teal + 1px white gap) — designer flag to
    tokenize the ring/gap carries over.
- **🛑 Omission-leak sweep (compiled CSS) — keyboard-cursor leaked cx's ring.**
  MonthPicker.scss reads `$cx-list-item` **DIRECTLY** for the `:focus td.cxs-cursor` rule
  (NOT the cell state-map — a difference from Calendar, which reads its day map), so the
  `../maps` `cursor` merge could not reach it: the cursor cell kept a transparent bg +
  `box-shadow: var(--cx-cursor-box-shadow)`. **Also (user-caught, 2026-07-21):** quarter
  cells are `<th>` → the browser UA stylesheet leaked `font-weight: bold`; the DS quarter
  is font-weight-medium 500 (`570:424`) and cx's `quarter` key sets only colour, so pinned
  `font-weight` on the `quarter` map key (year gets 600 via `.cxe-monthpicker-year`; months
  are `td` = UA normal 400). Cursor fixed with a **scoped** override
  (`.cxb-monthpicker:focus td.cxs-cursor, …th.cxs-cursor { background-color:
  strong/background-indent; box-shadow: none }`) — same specificity, loaded later, wins;
  the cursor+selected combo (higher specificity) keeps the active fill. → *Lesson: a
  widget can read the RAW `$cx-list-item` for some cell states even when it has a derived
  cell map — verify EACH state in compiled CSS; a cell-map merge is not guaranteed to
  reach every state.*
- **Cell GEOMETRY is raw CSS** (`../overrides/monthpicker.scss`, §6 grid-snap, all ÷4).
  cx tokenizes only the mismapped container width, so cell SIZES are DS-authored: month
  `td` 40×32 (`570:420`), quarter `th:not(.cxe-monthpicker-year)` 32×32 (`570:425`), year
  column via 16px side gutters + `rowSpan=4` × 32px = 128px tall (`570:417`).
- **Interactive states covered — no P6 gap.** The picker defines hover (nodes) and a
  focus affordance (keyboard cursor → hover fill; selected → teal focus ring); the field
  reuses the input map's reconciled hover + focus. So — unlike the toggles — **no
  missing-state designer flag** for this component. The only designer flag carried over
  is the shared ring-gap token (`#FFFFFF`, same as the calendar ring → **Marko
  Sikirica**).
- **NOT verified by me in-browser (per house rule).** All rules verified in compiled CSS
  per state; `vite build` clean. **Needs the user's visual check:** the container
  `width: max-content` fix (that the panel sizes to the grid, not 40px, and the year list
  scrolls cleanly with the vertical scrollbar), plus the cell colours/ring live.

### Telco `DateTimeField` (`567:193` "Calendar" → master `663:1007`; state set "Primitives DateTimeField" `570:414`)

- **Kind-1 (1:1 CxJS widget) — themed, NOT wrapped.** Maps to cx `DateTimeField` (a text
  input whose dropdown renders a cx `DateTimePicker`) — the same field/picker split as
  DateField/Calendar and MonthField/MonthPicker. No `components/` folder; `<DateTimeField>`
  used directly, variants via props. The DS master `663:1007` IS the picker PANEL: five
  "Picker Column"s laid out `year - month - date` ⟨gap⟩ `hours : minutes`, each column a
  chevron-up + a bordered 3-row clip + a chevron-down — structurally identical to cx's five
  `WheelComponent`s, including the same `-` / `:` separators and the same spacer between the
  date and the time group.
- **Field shell + left icon + arrow glyphs inherited for FREE — ZERO field rules, ZERO icon
  work.** `DateTimeField` reads the shared `$cx-std-field-state-style-map` reconciled in
  `input.scss`, its left-icon default is `"calendar"` (`DateTimeField.prototype.icon` — the
  glyph already registered in `src/icons/calendar.tsx` for DateField), and the wheel arrows
  render `Icon.render("drop-down")`, already re-registered to the DS Feather chevron; the up
  arrow is that same glyph rotated 180°, which is exactly the DS "Chevron up" (`43:2891`).
  This pair of files themes the PANEL only.
- **Also free, verified against the node** (`../src/theme/maps/datetimepicker.scss` header):
  panel bg `--cx-datetimepicker-background-color` = surface-background #f7f7f8; panel radius
  `--cx-theme-border-radius` = radius/sm 10; clip border 1px/`global/border` + radius 10 via
  `--cx-wheel-border-*`. The clip's background is bridged to the SAME token as the panel —
  which matters twice: it matches the DS's transparent clip visually AND keeps cx's dimming
  masks working (they paint `background: inherit`, so a truly transparent clip would dim
  nothing).
- **🛑 #15 TOKEN MISMAP — the two `cx-wheel/option-padding-*` tokens are bound to the wrong
  slots, and `cx-datetimepicker/padding` to nothing.** On the master node,
  `cx-wheel/option-padding-x` (=4) is the PANEL's padding (`p-[var(--cx-wheel/option-padding-x)]`
  on the root), and `cx-wheel/option-padding-y` (=4) is the Picker Column's chevron↔clip GAP.
  The option's real padding renders `space/10` 4 × `space/30` 12. cx reads both tokens as the
  OPTION's padding (`$cx-default-wheel-option-padding`), so it lays the option out 4×4 instead
  of 4×12; meanwhile cx's own panel-padding token `cx-datetimepicker/padding` is bound to
  nothing on the node and the #15 layer gave it 12px — which is the option's x padding. **The
  two are exactly swapped.** → Fixed at the widget layer (`../src/theme/overrides/`), token
  layer left as the DS authored it — same call as the `monthPickerWidth` mismap. **FLAG for
  the token pass (#15).**
- **🛑 Panel STROKE — node beats token.** `cx-datetimepicker/border-width` = 1 exists in the DS
  collection, but neither the master (`663:1007`) nor the Example frame (`1097:3185`) renders a
  stroke: the root carries fill + radius only. Nulled to its no-op (width 0 **and** colour
  transparent). Invisible in the shipped usage either way — cx-theme-variables already forces
  `--cx-datetimepicker-border-width: 0` on `.cxm-dropdown` — but a standalone panel would have
  drawn a border the DS does not have. (P1: the render is truth.)
- **SELECTION BAND — §6 null the cx superset, and a two-declaration state-mix trap.** cx paints
  the centre row with a 2px top+bottom BLUE border over a 10%-blue fill (`$cx-wheel-selection-
  state-style-map`), going a stronger blue on `.cxs-active`. The DS row (Year Active `596:281`)
  is a plain `strong/background-active` fill on a radius/xs 8 rect, no stroke. Reconciled in
  `../src/theme/maps/datetimepicker.scss`; cx's `margin-top: -2px` (which only compensates for
  the removed border) is zeroed with it. ⚠️ **The `active` key needs BOTH `background` and
  `background-color`:** cx writes the blue as the `background` SHORTHAND while cx-theme-variables
  adds a SECOND declaration on top — `background-color: color-mix(in srgb,
  var(--cx-button-active-state-mix-color) 12%, transparent)`, the generic active state-mix.
  Overriding one key leaves the other, and `background-color` is emitted last, so the state-mix
  wins. Caught only by reading the compiled rule. → *Lesson (a sharper edge of §6): a single
  state can carry TWO competing declarations for the same paint — one from cx, one from the
  theme package's state-mix. Check the compiled rule, not just that "my value is in there".*
- **Dimming.** cx overlays two masks at opacity 0.6; the DS dims its off-centre options with
  `opacity/disabled` 50% → pinned to the token. Because the clip bg equals the panel bg, a 0.5
  mask reproduces the DS 50% option exactly.
- **Geometry** (`../src/theme/overrides/datetimepicker.scss`, all DS space primitives via the
  `$space-*` SCSS mirror): panel `inline-flex` + gap `space/20` 8 (cx relies on inline
  whitespace between the wheels, which is font-dependent) with the date↔time spacer at 16 so
  the group gap totals the DS `space/70` 32; column padding 28 = the 24px chevron box + the 4px
  gap; option 4×12 on an 18px (`font/line-height/md`) line in a 59px column; chevron box 40×24
  flush to the column edge (cx ships a bare 16×16 glyph inset 5px). Panel font-size pinned to
  `text-md` 13 — cx hardcodes 14 and cx-theme-variables has **no** `dateTimePickerFontSize` key
  to bridge, the one place in the date family that misses the DS type scale.
- **⚠️ Known 1px-per-edge delta — Figma inside-strokes vs CSS borders.** cx's clip is
  `box-sizing: content-box` with a real border, so each column measures 61×136 against the DS's
  59×134 (the DS Picker Column `610:547` draws its 1px stroke INSIDE the 59, overlapping the
  option row). Everything inside matches exactly; only the stroke lands a pixel out per edge
  (panel 409 vs 399 across five columns). Left as is deliberately: `box-sizing: border-box` does
  not change a `width: fit-content` clip, and an `inset` box-shadow — the only true inside-stroke
  in CSS — paints BELOW children, so the selection band would cover the border across the centre
  row, the reverse of the Figma render.
- **🛑 CHEVRON COLOUR is a per-state TOKEN BINDING, not an opacity dim (P2) — QA-caught.** cx
  paints the wheel arrows in `currentColor` at `opacity: 0.5` (≈ #828282 against the DS text),
  which reads far heavier than the DS. The DS binds two different COLOURS to the same glyph:
  **Default** (`598:358` / `610:319`) = `accent/border` **#cdcece**, a genuinely light grey;
  **Hover** (`598:360` / `610:322`) = `global/text` **#050505** on the `strong/background-active`
  fill. The glyph itself was already right (the registered DS `drop-down`, rotated 180° for the
  up arrow — geometrically identical to DS "Chevron up" `43:2891`, whose icon box is
  `left-1/4 right-1/4 top-[37.5%] bottom-[37.5%]` = the same 8×4 chevron); **only the colour was
  wrong.** → opacity nulled, both states set a colour. **`accent/border` was missing from the #5
  token layer** — added to `tailwind.css` from the live node (light #cdcece; the DARK value is not
  readable from the DS file, so it falls back to the dark text at 50% and is flagged to Marko,
  same treatment as `strong/border-hover`). → *Lesson: "our icon looks wrong" is usually the
  COLOUR binding, not the path. Check the per-state variable defs on the icon's own node before
  touching the glyph.*
- **🛑 P6 — the DS ships NO focus state anywhere on this component**, and no per-wheel active
  marker (only the chevron Hover above). The ring goes on the **active wheel's clip**, not the
  panel: `DateTimePicker.onFocus` assigns the first wheel to `activeWheel` whenever none is set
  and `onBlur` clears it, so `.cxs-active` exists *exactly* while the panel is focused — a ring
  there is always visible on focus AND shows which column the arrow keys drive. A second ring
  around the whole panel (`--cx-theme-focus-box-shadow` on `.cxb-datetimepicker:focus`) was shipped
  first and **removed after QA (2026-07-22)**: inside a dropdown it reads as a stray double border
  over the dropdown's own chrome. Ring technique + 1px rendering follow the calendar/monthpicker
  precedent. **The missing-state gaps are flagged to the UI designer (Marko Sikirica), alongside
  the carried-over ring-gap token and the dark `accent/border` above.**
- **Verified in-browser** (light + dark): the panel opens with the DS layout, fills, dimming and
  chevron hover; measured live — panel `inline-flex` gap 8 / padding 4 / border 0 / 13px /
  #f7f7f8 / radius 10, column padding 28 0, option 59×26 at 4px 12px / line-height 18, selection
  59×26 at radius 8 with the DS fill and no border, arrows 40×24 at opacity .5, masks at .5.

### Telco `Menu Item` (`322:64` "Menu" page → state set `330:1839`)

- **Kind-2 (subtree) → cx `Menu` + `MenuItem`** (mapping-table row 69 — was
  *"proposed — confirm on first use"*; **confirmed WITH the user** via AskUserQuestion
  on this first Menu mapping). Names align with the DS, so files/export/id are
  `menu` / `MenuShowcase` (no §2 naming deviation). Themed, NOT wrapped — the DS look
  lives in `src/theme/maps/menu.scss` + `src/theme/overrides/menu.scss`; the showcase
  uses `<Menu>` / `<MenuItem>` directly (Button/List model, not a catalog component).
- **Variant set = State, FOUR states** (`Idle`/`Hover`/`Active`/`Focus`), drilled
  per-variant (Idle `330:1822`, Hover `330:1840`, Active `330:1849`, Focus `5001:2146`).
  Each item = `[optional Tree Indicator] + icon + (label + description) + optional right
  chevron`. Label `global/text` 13/500/16; description `global/text-subtle` 400/18;
  padding `cx-menu/item-padding-x` 8 + `cx-list/item-padding-y` 8 (both already in the
  #15 token layer); corner `radius/sm` 10.
- **WHICH MAP — the DERIVED `$cx-menu-list-item`, not `$cx-list-item`.** cx MenuItem
  reads `$cx-menu-list-item`, which nav/maps.scss derives once as
  `cx-deep-map-merge($cx-list-item, (default: (padding: null)))` — a **snapshot** taken
  at package-load (and the package `List.scss`→`Menu.scss` order means it already carries
  List's merges). Reconciling `$cx-list-item` (maps/list.scss) does NOT flow here, so
  `menu.scss` merges `$cx-menu-list-item` **directly** (same lesson as the Input Field's
  `$cx-std-field-state-style-map`). Kept as a map (ladder step 2), NOT the global
  `--cx-item-*-background-color` themePreset vars (ladder step 1), because those vars are
  SHARED by Button/Calendar/MonthPicker/List — and Menu's Active fill differs from List's
  anyway (see next bullet), so a global var can't serve both. Menu-scoped map is correct.
- **cx MenuItem consumes ONLY four state keys** — verified in compiled `.cxb-menuitem*`
  CSS: `default`, `hover`, `selected-cursor`, `disabled`. The `cursor` / `selected` /
  `selected-hover` keys the package merges into the map are **DEAD** for menu items
  (MenuItem.scss never emits them) — do not bother reconciling them. State mapping:
  - **Idle → `default`** (`.cxs-focusable > .cxb-menuitem.cxs-cursor`): transparent; added
    `radius/sm` 10 + the DS item padding 8/8 on the box (fill is a rounded rect, content
    inset). `color: inherit` + font-size stay from the package merge → label = global/text.
  - **Hover → `hover`**: DS `strong/background-hover` (replaces cx's runtime
    `--cx-item-hover-background-color`). Same tint as the DS List Item hover.
  - **Active → `selected-cursor`** (the cursor/current item): DS `canvas/background-active`
    (#efeff0 light / #fcfcfd0f dark — replaces cx's runtime `--cx-item-active-background-color`).
    ⚠️ **This differs from the DS List Item Active** (`strong/background-active`, translucent) —
    a genuine per-component DS difference (render is truth), which is why Menu can't share
    List's map. The package already nulled `color`/`box-shadow` here, so the fill carries
    NO shadow — leaving the focus ring free to layer with no cascade fight.
  - **Focus → `.cxb-menuitem:focus` ring** in overrides/menu.scss (MenuItem has NO focus
    map slot — base only sets `outline: none`). DS ring = `0 0 0 1px #FFFFFF, 0 0 0 2px
    global/text-accent` (#0c7279); the 1px gap uses `surface-background` so it tracks
    light/dark (raw #FFFFFF → flagged to the designer to tokenize, same policy as List/
    Calendar rings).
- **Active and Focus COINCIDE in cx's menu model (documented reconciliation).** cx moves
  the cursor to an item ONLY on `onFocus` (Menu.tsx:452 — NOT on hover; verified), and
  clears it on focus-out (moveCursor(null)), so the cursor item ⟺ the DOM-focused item.
  The current item therefore always shows the `canvas/background-active` fill (Active) AND
  the `:focus` ring (Focus) together — the DS spec sheet's separate "Active" and "Focus"
  cells collapse onto one "current item" state in a real keyboard-navigable menu. Faithful
  to how the menu behaves; a fill-without-ring "Active" doesn't independently occur.
  Hover stays distinct (mouse hover doesn't move the cursor → `:hover` tint only).
- **§7 layer-visibility props DROPPED.** The DS `showIcon`/`showText`/`hasDescription`/
  `rightIcon`/`showTreeIndicator` are Figma authoring toggles, not CxJS props — content
  presence is the signal (an item omits the icon/description it lacks). The leading icon is
  a consumer SLOT (placeholder gear in the DS, like the Button placeholder glyph, §6); cx
  ships no gear, so bundled cx glyphs (`search`/`file`/`folder`) stand in for the demo.
- **No missing-state designer flag** — unlike the toggles, the DS Menu Item defines BOTH
  Hover and Focus, so P6 is satisfied. The node defines **no Disabled** variant (omission);
  cx's stock disabled (opacity .4) is left as-is — nothing to strip, flagged as a minor gap.
- **Menu Heading (`334:5726`)** = semibold 600 / 13 / line-height 18 / `global/text`, px
  `space/30` py `space/10`. **Menu Separator (`337:8898`)** = 1px `global/border` line, px
  `space/20` py `space/30`. Both shown in the showcase as DS-token-styled rows (non-
  interactive Menu children); not yet cx-widgetized (cx renders `<hr>` for separators, a
  future refinement). **Menu Tree Indicator (`2059:12553`, Level 1/2/3 nesting)** — a
  distinct sub-component (inline-tree vs flyout-submenu is its own design decision);
  **deferred as a follow-up.**
- **Build green** (`vite build`); all five states verified in the compiled `.cxb-menuitem*`
  CSS per state.
- **🛑 QA fix 2026-07-23 — states collapsed on the wrong surface + focus fill missing.**
  User QA (light) flagged that Hover and Active/Focus rendered the SAME and the focused
  item showed the ring but no grey fill. Two causes, both fixed:
  1. **Surface collapse — the DS hover/active only separate on a WHITE surface.**
     Measured the DS renders (pixel-sampled the state screenshots): **Hover = #f6f6f6,
     Active/Focus = #efeff0** — a 7-unit gap, on the DS component's pure-WHITE frame.
     `strong/background-hover` is `#02020309` (≈3.5% alpha), so it composites to #f6 only
     over #fff; over any greyer surface it darkens toward the opaque Active #efeff0 and
     the two collapse. Two surfaces were tried and REJECTED: `surface-background`
     (#f7f7f8 → hover ≈#ef, Δ≈1) and `overlay-background` (translucent → over the grey
     page ≈#f9 → hover ≈#f0, Δ≈1). Even the DS's OWN dropdown surface (`overlay/background`
     #fcfcfd flat) only yields Δ≈4; the crisp 7-unit separation needs ~#fff. **The DS's
     surface tokens are all off-white, so the hover/active pair genuinely under-separates
     on them — a DS token-contrast gap, flagged to the designer (Marko Sikirica).** Fix:
     the menu demo sits on a scoped `.menudemo` surface (showcase/index.scss) = white in
     light (`global/text-consistent`, the DS's only #fff token) + the dark elevated overlay
     in dark (where the DS's dark tints are inherently only ~2 units apart — matched, not
     exceeded). *Lesson: a translucent hover token's contrast depends entirely on the
     surface; verify it on the DS's real container AND pixel-measure the DS render — the
     token binding alone hides a contrast collapse.*
  2. **Focus fill + keyboard-only ring.** The `selected-cursor` (canvas/background-active)
     fill only lands when the item is the Menu *cursor*; a CLICK-focused item may not be,
     so it showed the ring with no fill. Fixed in `overrides/menu.scss`, split by intent:
     `.cxb-menuitem:focus` pins the `canvas/background-active` FILL (click OR keyboard —
     the Active look; selected-cursor agrees for the keyboard-cursor case), and
     `.cxb-menuitem:focus-visible` carries the teal RING keyboard-only — so a mouse click
     shows the fill WITHOUT the ring (the ring is a keyboard affordance; same
     `:focus-visible` policy as the Accordion). Also added `user-select: none` to
     `.cxb-menuitem` (the blue "Sign out" the user saw was native text-selection).
  Re-verified in compiled CSS (`.cxb-menuitem:focus{background-color:var(--color-canvas-background-active);box-shadow:…}`,
  `.cxb-menuitem{…user-select:none}`, `.bg-overlay-background{…}`). Live re-QA pending.

### Telco `Window` (`186:794` "Overlay" page → `186:963`, Mod=Default)

- **Scope decided with the user.** The DS "Overlay" page holds TWO components —
  `Window` (`186:963`) and a bare `Dropdown` surface (`262:989`). Mapped **Window
  only**; the Dropdown surface was **deferred** (kept scoped to the LookupField
  dropdown per that entry's note — theming ALL `.cxb-dropdown` is a #15 token call).
- **Kind-1 leaf → cx `Window`.** Names align (DS `Window` = cx `Window`), no
  collision. The DS node is ONE translucent surface: bg `cx-window/background-color`
  #fcfcfddf (= `overlay/background`), `elevation/50` shadow + 14px background blur,
  `radius/md` 16 corners, border-width 0. Header row = [placeholder brand icon +
  "Title"] + open `Window Header Slot` + close ✕; then `Window Slot` (body) +
  `Window Footer Slot` (hidden by default). cx DOM: `.cxb-window` >
  `<header .cxe-window-header>` (title text + header ContentPlaceholder + close
  `Button mod="hollow" icon="close"`) > `.cxe-window-body` > `<footer>`.
- **Most of it was already carried by the #15 `--cx-window-*` layer** +
  `cx-theme-variables`' `Window.scss` (bg → overlay/background, text → global/text,
  font-size → text-md, header padding 8 / margin 12 / semibold / border 0, block
  box-shadow → `--cx-overlay-box-shadow` = `--shadow-50` = elevation/50 drop + inner
  highlight). Reconciliation was three deltas:
  - **Corner radius (maps).** cx-theme-variables hardcodes the window block AND the
    header top corners to `var(--cx-theme-border-radius)` = radius/sm **10**; the DS
    Window is radius/md **16** (no `--cx-window-border-radius` token exists). Merged
    `border-radius: var(--radius-md)` into `$cx-window-state-style-map` default +
    `border-top-left/right-radius: var(--radius-md)` into the header map
    (`src/theme/maps/window.scss`). Verified compiled:
    `.cxb-window{…border-radius:var(--radius-md)…}`,
    `.cxe-window-header{…border-top-left-radius:var(--radius-md);border-top-right-radius:var(--radius-md)…}`.
  - **Header spacing re-mapped (maps).** The DS header (node `186:965`)
    is `p-[header-margin=12] gap-[header-padding=8]`, NO margin (full-bleed to the
    window edges). `cx-theme-variables` maps the two tokens BACKWARDS — CSS `padding`
    ← header-padding (8) and CSS `margin` ← header-margin (12), with no gap — which
    inset the header 12px from the window (an extra ~24px vertical band pushing the
    body down) and landed the close ✕ 20px from the right edge instead of the DS's 12.
    Re-asserted the render in `$cx-window-header-state-style-map`: `padding:
    var(--cx-window-header-margin)` (12), `gap: var(--cx-window-header-padding)` (8),
    `margin: 0`. Verified via node coords (title at 12,12; close right-edge 623 =
    635-12; header height 58 = 12+34+12) and compiled CSS. **→ #15 / cx-theme-variables
    header padding↔margin mapping should be corrected at source too.** Also set
    `align-items: center` here (per the user; cx-theme-variables ships `start`).
  - **Title 8px left pad — baked into the header left inset (maps).** The DS title
    sub-frame (`1943:5417`) carries `pl 8`: the title sits at 12 header-pad + 8 = 20px
    from the window edge, while the close ✕ stays at 12. cx renders the Window `title`
    as a BARE text node (first flex child) with NO element to pad, so — keeping the
    standard `title="Title"` API (a custom `header={<span>}` was tried first and
    rejected by the user as non-standard) — the 8px is added to the header's
    `padding-left` only (`calc(header-margin + header-padding)` = 20; top/right/bottom
    stay 12, so the close is unaffected). The DS leading brand icon stays dropped as a
    placeholder (§6).
  - **§6 omission — the backdrop blur (overrides).** `elevation/50` carries a 14px
    `BACKGROUND_BLUR` that box-shadow can't express, so `--shadow-50` covers only the
    drop+highlight. The surface is translucent, so it must frost what's behind it:
    added `backdrop-filter: blur(var(--elevation-50-background-blur))` to `.cxb-window`
    (`src/theme/overrides/window.scss`) — same treatment as the LookupField overlay;
    the radius/md corners clip it. Verified compiled
    (`.cxb-window{…backdrop-filter:blur(var(--elevation-50-background-blur))}`).
  - **🐛 Two wrong #15 header tokens (tailwind.css).** `--cx-window-header-color` AND
    `--cx-window-header-background-color` were both emitted as
    `var(--color-global-text-inverse)` — a TEXT token, near-white in light mode. That
    made the "Title" **invisible** (white text on the light translucent surface) and
    painted a solid header band. Node `186:963` is truth: header text = `cx-window/color`
    #050505 = **global/text** (dark), header has **no distinct fill** (one unified
    surface). Fixed to `var(--color-global-text)` / `transparent`. These vars are
    window-header-only (safe, localized), like the Button disabled-text value fix.
    **→ #15 generation must be corrected at source** (it points header-color/bg at
    text-inverse). Verified compiled: `--cx-window-header-color:var(--color-global-text)`,
    `--cx-window-header-background-color:transparent`.
- **§7 — DS `showTitle` / `showFooter` are layer-visibility booleans, NOT props.**
  cx shows the title when `title` is set and the footer when `footer` is passed;
  content presence is the signal (same as the split-button `show*` / menu `showIcon`).
- **§6 — the DS title's leading brand icon is a PLACEHOLDER glyph** (like the Button's
  alert-triangle), not part of the Window's identity. cx's `title` is text-only, which
  is faithful — the demo renders a text-only title. The open header slot is consumer
  content.
- **🛑 P6 — the DS Window ships ONLY Mod=Default; no hover/focus/active/disabled.**
  The one interactive sub-element (close ✕ = `Button mod="hollow"`) inherits cx's a11y
  defaults (hollow hover tint + focus ring, both already reconciled in the Button work).
  NOTIFIED the user + routed to the designer (Marko Sikirica).
- **§6 icon — cx `close` glyph ≠ the DS close ✕ → OVERRIDDEN app-wide (user chose).**
  cx's `close` is a dense filled 32-grid X; the DS close (`43:3355`, "Icons" page) is a
  thin single-stroke Feather X (16px, stroke 1.6, round caps). `close` is a GENERIC
  registry name (every window/toast/`dismiss` ✕), so this was an app-wide call — the
  user confirmed adopting the DS Feather X everywhere (like `drop-down`/`forward`).
  Re-registered `"close"` in `src/icons/close.tsx` (path `M12 4L4 12M4 4L12 12` VERBATIM,
  `stroke: currentColor`), barrel-imported from `src/icons/index.ts`. Build green.
- **Not exposed:** cx's stock `resizable`-active shadow + the `alert` mod (no DS
  equivalent); `resizable`/`draggable` left at cx defaults. `--cx-window-body-*` /
  `--cx-window-footer-*` vars aren't emitted → body/footer resolve to transparent /
  no padding (the DS shows no body fill; footer is a hidden slot) — the demo adds its
  own content padding rather than baking a DS-unspecified body padding.
- **Build green; reconciliation verified in compiled CSS.** Portal/overlay, so the
  showcase shows it live via a trigger button (modal, centered). **Live visual QA
  pending** (per no-self-browser-verify — awaiting the user).

### Telco `Dropdown` (`186:794` "Overlay" page → `262:989`)

- **The second component on the "Overlay" page** (alongside `Window`). Deferred at
  first (kept scoped to LookupField), then mapped on a follow-up. Kind-1 leaf → cx's
  shared `Dropdown` overlay surface (`.cxb-dropdown`); names align, no collision.
- **The DS node is one translucent surface:** bg `overlay/background` #fcfcfddf,
  `elevation/50` shadow + 14px background blur + 1px inner highlight, `radius/md` 16,
  border-width 0, 8px pad. Verified via `get_variable_defs` + `get_design_context` +
  the render (a translucent rounded card).
- **🛑 SCOPE — GLOBAL, decided with the user (`AskUserQuestion`).** `.cxb-dropdown` is
  the ONE surface every overlay widget renders into (Select, Date pickers, Menu
  submenus, standalone popovers). cx-theme-variables painted it OPAQUE grey
  (`--cx-theme-background-color`) at `--cx-theme-border-radius` (radius/sm 10) — which
  every DS dropdown contradicts. The user chose **global surface + radius/md 16**
  (over "radius stays 10" and "scoped/showcase-only"). So the translucent
  `overlay/background` + 14px blur + radius/md 16 are applied to ALL dropdowns.
- **Reconciliation:**
  - **bg + radius (maps).** `map.merge` into the FLAT `$cx-dropdown-styles`
    (`src/theme/maps/dropdown.scss`): `background-color: var(--color-overlay-background)`,
    `border-radius: var(--radius-md)` (was `--cx-theme-background-color` opaque /
    radius/sm 10). Verified: `.cxb-dropdown{…background-color:var(--color-overlay-background);border-radius:var(--radius-md)…}`.
  - **§6 blur (overrides).** `.cxb-dropdown { backdrop-filter: blur(var(--elevation-50-background-blur)) }`
    (`src/theme/overrides/dropdown.scss`) — the 14px BACKGROUND_BLUR box-shadow can't
    carry, same as the Window. Verified in compiled CSS.
  - **shadow / border / padding** were already right: `--cx-overlay-box-shadow`
    (= shadow-50), `--cx-dropdown-border-width` 0, and conditional `.cxs-pad` →
    `--cx-dropdown-padding` 8 (widgets opt in via `pad`; not forced globally).
- **🛑 RADIUS CONFLICT — confirmed by drilling both nodes.** The generic Dropdown
  (`262:989`) is radius/md **16**, but the DS "Select Dropdown" (`749:1704`,
  re-verified) is radius/sm **10** — the DS genuinely specs two dropdown radii. So the
  LookupField dropdown is re-scoped back to radius/sm in `overrides/lookupfield.scss`
  (`.cxb-dropdown:has(> .cxe-lookupfield-dropdown){ border-radius: var(--radius-sm) }`),
  which also **replaced** the old LookupField-scoped bg/blur rule (now redundant —
  global covers it). Verified compiled.
- **⚠️ COLLATERAL to verify (P6-style flag).** Every OTHER widget dropdown now inherits
  the global radius/md 16 + translucent surface: **Date pickers** (`.cxb-calendar/
  monthpicker/datetimepicker` inside `.cxb-dropdown`) and **Menu submenus**. The
  translucent bg+blur is almost certainly right for them (all DS overlays use
  `overlay/background`), but the **radius** wasn't verified against their DS nodes — if
  any specs radius/sm 10, re-scope it like Select. **ROUTED TO DESIGNERS** (the
  generic-16 vs Select-10 inconsistency was raised with the DS team in Figma, 2026-07);
  reconcile per their answer (one canonical dropdown radius, or per-widget re-scopes).
- **Showcase:** cx `Dropdown` is a positioned overlay (anchors to a trigger via a
  related element), so the demo is a toggle button + `Dropdown` (`pad`,
  `onResolveRelatedElement` → the demo wrapper), mirroring the SplitButton pattern.
  Build green; **live visual QA pending** (no-self-browser-verify).

### Telco `Pagination` (`255:723` → master `675:1416`, page "Pagination")

- **Mapping-table says kind-1 (`Pagination`→`Pagination` leaf), but built kind-3
  CUSTOM instead — decided with the user.** cx *does* ship a `Pagination` widget
  (`node_modules/cx/src/widgets/grid/Pagination.tsx`), but it is the wrong shape
  twice over: (1) it renders a **joined button group** (`margin-left:-1px`, shared
  solid borders, outer-radius only on the ends) where the DS shows **separate**
  rounded buttons 2px apart; (2) it renders a **sliding window** of consecutive
  pages (`minPage-1 … maxPage+1`) with **no `…` ellipsis** and no first/last
  anchoring, where the DS truncates long ranges `1 2 3 … 12`. The ellipsis is a real
  behaviour the widget can't produce, so → `components/pagination/` (createFunctional
  component), not a themed widget. → *Table gives the default; the node's actual
  behaviour overrode it (§2 Unknown-style re-classification, user-confirmed).*
- **Stateless / borrowed state.** `page` is consumer-owned (a two-way bound
  accessor); the component only reads it and writes on click/arrow — no
  `PrivateStore`, no `$local` (unlike Accordion/Split-Button). `pageCount` is a
  plain `number` prop (closed over, not a binding): `expr` args must be accessors
  (`Binding.get` rejects a literal), so only `page` is tracked reactively and
  `pageCount`/`siblingCount` are closed over in the compute fn. `page || 1` guards
  the unset window so an unbound pager reads as page 1.
- **Reactive page list via `Repeater`.** `records={computable(page, p =>
  buildPages(p, pageCount, siblingCount))}` returns `{id,kind,page,active}[]`; each
  record is a `page` (clickable) or a `gap` (`…`), rendered as two sibling nodes
  toggled by `visible` off `$item.kind` (object-form `{{expr}}`/`{{bind}}`, allowed
  for the runtime-only record alias). `buildPages` keeps a width-preserved window
  (`2·sibling+1`) around current + always first/last, filling a one-page skip with
  the number (never `1 … 3`): page 1/12 → `1 2 3 … 12`, page 6 → `1 … 5 6 7 … 12`
  (matches the DS).
- **🛑 `records` MUST be `computable`, NEVER `expr` (real crash, fixed).** A first
  build used `records={expr(page, …)}`; clicking a page **crashed the app**. Cause:
  the Repeater's records adapter memoizes its source (calls `.memoize()` on the
  selector). `expr()` returns a plain `Selector` with **no `.memoize`**; `computable()`
  returns a `MemoSelector` (has it). So `expr` is fine for scalar props
  (`visible`/`disabled`/`tabIndex` here) but **`records`/list sources need
  `computable`**. → *Lesson: reactive list `records` = `computable`, not `expr`.*
- **Fills — render is truth, per-button (§P1).** Read off the single DS instance +
  the "Example" instance `847:2194`: current page → `strong/background-active`
  (`#0202030f`); **disabled arrow → `strong/background-alt` (`#02020306`) +
  `global/text-subtle`** — the prev `«` carried this fill *because the instance is on
  page 1* (can't go back → prev disabled), NOT a hover tint (user caught this — my
  first reading offered it as a hover); focus → the DS teal ring (`0 0 0 1px surface,
  0 0 0 2px global/text-accent`, from the Example instance's focused button).
  Buttons: `radius/xs` 8, 34×34, font cx-button (13/500/lh16), `global/text`.
- **Icons come for free.** cx's `forward` was already re-registered app-wide as the
  DS double-chevron (`src/icons/forward.tsx`), but this custom component uses the
  DS-named `chevrons-left`/`chevrons-right` glyphs directly (registered for the
  Section) — no rotation, exact DS orientation.
- **Boundary safety.** The disabled arrow sets `pointer-events:none` + `tabIndex -1`
  (blocks click + Enter), and the handlers also clamp (`p>1` / `p<pageCount`) — two
  independent guards, so the pager can't run past either end.
- **⚠️ P6 — hover is a DS gap (flagged to the designer).** The DS Pagination node is
  a single static instance with no State axis → **no hover variant**. Applied the
  a11y-neutral default (`strong/background-hover`, the List/Accordion tint) and
  flagged to Marko Sikirica. Focus IS specced (teal ring) → no focus flag; disabled
  IS specced (background-alt, per the user's page-1 correction) → no disabled flag.
- **Build green; live visual QA pending** (no-self-browser-verify — user to verify).

### Telco `Tooltip` (`420:1101` "Tooltips" page → set `420:1102`)

- **Kind-1 leaf → cx `Tooltip`** (`.cxb-tooltip`, names align). Not placed in markup —
  attached to any element via the universal `tooltip` prop; cx renders + positions it
  into the overlay layer at runtime. Variants read from the node: `Placement = Top
  (427:3) · Bottom (522:115) · Left (522:123) · Right (522:127) · Error (2115:6272)`.
- **The `Placement` axis is TWO concepts, not one mod set (§3).**
  - **Top/Bottom/Left/Right → the runtime `placement` prop**, NOT CSS mods. One
    surface shown in four positions; cx positions the arrow itself. DS Top→`up`,
    Bottom→`down`, Left→`left`, Right→`right`.
  - **Error → cx's BUILT-IN `mod="error"`** (§4 path (a): same concept, cx ships it,
    already token-wired via the `tooltipError*` keys in #15). No new mod, no prompt
    needed beyond noting the match. `tooltip={{ mod: "error" }}`.
- **`enableTooltips()` is opt-in — wired in `src/index.tsx`.** cx ships the tooltip
  mouse-move/leave ops behind `enableAllInternalDependencies()` (not auto-run on a
  `cx/widgets` import); the `tooltip` prop is inert until called. Added one call.
- **Token layer already existed (#15) — no `maps/tooltip.scss` needed.** bg/color/
  padding(8)/radius(`radius/sm` 10)/arrow(4)/font(`text-sm` 13)/border(width 0 +
  transparent) all resolve from the static `--cx-tooltip-*` layer in tailwind.css.
  Shadow resolves to `--shadow-50` via the tooltip→overlay box-shadow cascade in
  `index.tsx` (defaultPreset `tooltipBoxShadow`→overlay, `overlayBoxShadow: --shadow-50`).
- **§6 audit — light (strict-strip NOT chosen; "keep fade + scale" decided with user).**
  - **Inner-highlight leak — the white ring (user caught it in QA).** The DS
    `cx/tooltip/box-shadow` effect is EXACTLY `elevation/50` DROP_SHADOW + 14px
    BACKGROUND_BLUR — **no 1px inner-highlight** (unlike the DS Dropdown/Window, whose
    effects include it). But the tooltip→overlay shadow cascade points
    `--cx-tooltip-box-shadow` at `--shadow-50`, which bakes in `inset 0 0 0 1px …` — on
    the dark tooltip that painted a bright white edge the DS doesn't have. Added a
    drop-only token `--shadow-50-drop` (same drop, no inset) in all three shadow blocks
    of tailwind.css and re-pointed the tooltip box-shadow at it in
    `theme/overrides/tooltip.scss`. *Lesson: `--shadow-*` = DS drop **+** inset
    highlight; a surface whose DS effect is drop-only must use the drop-only token.*
  - **Backdrop blur — NOT applied (render is truth).** The DS effect lists a 14px
    `BACKGROUND_BLUR`, but the DS tooltip fill is **opaque `#343638` (100%)**, so the
    blur is invisible in the DS render itself (an opaque fill covers what's behind it).
    A `backdrop-filter` was added first, then removed once the fill was confirmed
    opaque — it would only add a pointless compositing layer. This DIFFERS from
    Dropdown/Window/Toast, whose fills are translucent so their blur IS visible.
  - **Border already nulled by the token layer** (`--cx-tooltip-border-width: 0` +
    transparent) — no per-state border leak to strip (unlike Button).
  - **cx's scale-in/out enter animation + opacity fade + `max-width:400px` kept** per
    the decision. Motion flagged **un-verified vs the DS prototype** (MCP can't read
    it — the Button-transition trap); reconcile timing if/when the prototype is read.
- **🛑 Token fix — DS bg is a FIXED opaque #343638; #15 had mapped it INVERTING.
  RESOLVED (remapped to DS-faithful, decided with the user).** The #15 pass mapped
  `--cx-tooltip-background-color` → `overlay-background-inverse` (translucent, and it
  **inverts**: `#141415ba` light / near-white `#fcfdfde6` dark) and color →
  `global-text-inverse` (which inverts to `#050505` black in dark). But the DS node is
  a **fixed opaque dark surface**: the Figma inspector shows `cx-tooltip/background-
  color` = **`#343638` · 100%** (confirmed opaque; same value read in dark mode, so it
  does NOT alias `overlay-background-inverse` — that token's values match in neither
  mode). First left as-is ("keep inverting"), then the user compared against the Figma
  value and had it **remapped**. Now in `tailwind.css`: `--cx-tooltip-background-color:
  #343638` (fixed, both modes), `--cx-tooltip-color: #fafafa` (fixed DS off-white — so
  text stays readable on the dark surface in dark mode, where `global-text-inverse`
  had gone black), and `--cx-tooltip-error-color: #fafafa` (same, on the danger fill).
  Error **bg** kept mode-adaptive `danger-background` (red in both modes; = the DS
  `#b73a3a` in dark — the DS error light value was never read, so not fabricated as a
  fixed value). *Lesson: verify the token VALUE + opacity + mode against the node even
  when a `--cx-*` layer already exists — a "done" token pass (#15) had this tooltip
  inverting + translucent when the node is fixed + opaque.*
- **Arrow geometry to eyeball.** cx draws the arrow as a CSS border-triangle sized by
  `--cx-tooltip-arrow-size` (4 → ~8×4); the DS arrow is a 12×4 vector. Same fill
  token, so colour matches; confirm the width reads acceptably in QA.
- **Showcase:** `entries/tooltip.tsx` — 4 placements + Error shown with
  `alwaysVisible` (all render at once), plus a live hover Button demoing the
  fade/scale. Registered `id: "tooltip"`.
- **Build green (tsc clean on new files); live visual QA pending** (no-self-browser-
  verify — user to verify placements don't overlap, error red, arrow, dark-mode look).

### Telco `Breadcrumb` (`1937:3966` → `Breadcrumbs` `324:889` + `Inner Breadcrumbs` `2340:13817`)

- **Kind-3 (no cx widget).** cx ships only `Nav` (a menu builder), no Breadcrumb —
  already the mapping-table classification. Built as `components/breadcrumbs/`
  (`Breadcrumbs`), registered `id: "breadcrumbs"`, nav label "Breadcrumb" (DS name).
- **Node = two families, one component + a `mod` (decided with the user).** Default
  `Breadcrumbs` (`324:889`): floating-card back button + `space/30` (12) gap + link
  hover → `global/text-accent` (teal). `mod="inner"` = `Inner Breadcrumbs`
  (`2340:13817`): plain ghost back button + `space/10` (4) gap + each item a **pill**
  (`px space/10` / `py space/15`, `radius/xs` 8) that fills `strong/background-hover`
  on hover, text darkening to `global/text`. Shared: separator `/`, item text
  `global/text-subtle` idle → `global/text` current, Inter 13/16/500.
- **Data-driven `items` array + `Repeater`, NOT an open children slot (user's call).**
  Unlike the accordion/split-button slots (arbitrary content), breadcrumb items are
  homogeneous link data `{ text, href, title?, active? }`, so `buildRecords()` (a pure
  builder, like Pagination's `buildPages`) owns the two positional DS rules: separator
  before every item but the first, last item = current page.
- **Two modes — static + LIVE (Pagination-style bound index).** An optional two-way
  `activeIndex: AccessorChain<number>` makes the trail interactive: records become a
  `computable(activeIndex, i => buildRecords(items, i))`, so the trail slices to
  `items[0..activeIndex]`, clicking a crumb writes its index (navigate up), and the
  back button steps `activeIndex` down one — the same live-binding shape as Pagination's
  `page`. Omit `activeIndex` → static (all items show, `href` navigation, `onBack` only).
  Showcase demos both variants live (clickable crumbs + back + a current-page readout +
  a "go to deepest" reset) plus one static demo for the `title` prefix.
- **§7 authoring-prop drops (confirmed with the user):** `showSeparator` → derived
  from index > 0; `showBackButton` → derived from `onBack` presence (pass a handler to
  show the button); `state` Idle/Hover/Active → not props (hover is CSS; "active" is
  the current-page data flag). Kept as real content: `text`, per-item `title` prefix
  ("Title -", regular weight), `href`.
- **Back buttons are cx `Button` widgets (widget-first).** Standard = `mod="subtle"`
  button inside the DS floating card (`strong/background` + `elevation/40` +
  `radius/sm`, mirroring the split-button card — the "chevron-less floating button"
  that split-button's findings said is a separate component). Inner = plain
  `mod="hollow"` icon button (the DS "Back Button" `2340:13797` binds `cx-button/*`
  tokens — it *is* a cx button, no card). Both get hover/focus/active from the
  DS-reconciled button theme for free; only the standard card shell is custom SCSS.
- **Icons (§6, registry-first) — ONE new registration, NOT two.** `arrow-left` is a
  real DS icon (Icons page `41:68`, "Arrow left" `43:2827`, Feather — exported,
  re-based off the tight-crop 10.9333 box onto the 16-grid by its +2.5333 inset =
  canonical Feather `arrow-left`, `currentColor`, width 1.6), so it registers (cx ships
  none), scoped by name. **The `/` separator is NOT a library icon** — a first pass
  wrongly fabricated a `breadcrumb-separator` icon from the drawn `<line>` in node
  `124:358`; the user caught it. The Icons page has no `/` divider (the only "Slash"
  `43:3239` is Feather's prohibited-circle ⊘), so the separator is rendered as a
  **literal `/` text character** in `.breadcrumbs_separator` (coloured `global/border`). →
  *Lesson: only register an icon that exists in the DS icon set; a glyph drawn inline
  in a component is not a library icon — render it as text/markup, don't invent one.*
- **🛑 P6 — DS defines NO focus state for items; a11y default applied + flagged.** The
  `Breadcrumb` node ships Idle/Hover/Active only. Items are interactive links, so
  `.breadcrumbs_link:focus-visible` gets the cx theme focus ring
  (`--cx-theme-focus-box-shadow`). **Routed to UI designer Marko Sikirica**
  (https://codaxy.slack.com/archives/D1NJF4TS6). Same OPEN focus gap as Button/Accordion.
- **Semantics:** `<nav aria-label="Breadcrumb"><ol><li>`; current page is a non-link
  `<span aria-current="page">`, other items are `<a href>`. Stateless (no store).
- **Build green (tsc clean on new files; vite build 360 modules ✓); live visual QA
  pending** (no-self-browser-verify — user to verify separator spacing, teal hover,
  inner pill, dark mode).

### Telco `Toast` (`201:635` "Alerts, Tag & Toasts" page → Toast section `1764:4114` → `Toast Message` `663:497`)

- **The URL was a whole PAGE, not a component.** `201:635` = the "Alerts, Tag &
  Toasts" page holding four distinct DS components — **Tag** (`201:636`), **Alert**
  (`273:593`), **Toast** (`1764:4114`), **Tree icons** (`4565:802`). Prompted the user
  for which to map; they chose **Toast**. (Tag/Alert/Tree-icons remain unmapped —
  future entries.) → *A page URL is not a component; drill and disambiguate.*
- **Kind-1 leaf → cx `Toast`.** Names align, no naming collision. Like Tooltip/Window
  there is NO `components/` folder — the cx overlay carries the behaviour; only theming
  (`maps/toast.scss` + `overrides/toast.scss`) + a showcase entry were added. The base
  toast (bg/border/radius/padding) was ALREADY wired via the #15 `--cx-toast-*` layer
  (`tailwind.css`/`_tokens.scss`) + the `toast*` `dsCoveredWidgetKeys` in `src/index.tsx`.
- **DS structure** (`663:497`, per-variant): a flex row [`Alert circle` 16 · `Message`
  text · `Inner Button` X 16] with 8px padding + 8px gap, `cx-toast/border-radius` (10),
  `cx-toast/border-width` (0), and the `cx/toast/box-shadow` effect = `elevation/50`
  DROP + a 14px BACKGROUND_BLUR (NO inner highlight).
- **Mods (§4 collision — "reuse cx names" chosen WITH the user).** DS `Mod` =
  Default/Positive/Warning/Danger. cx's stock `$cx-toast-mods` ships hard-coded-hex
  `warning`(#f09037)/`success`/`error`/`primary` — none match the DS. Mapping:
  Default → base (no mod); Positive → `mod="success"`; Warning → `mod="warning"`;
  Danger → `mod="error"`. Reconciled ONTO those cx names in `maps/toast.scss`
  (`background-color` → `positive`/`warrning`/`danger` `/background` tokens; `color` →
  `global/text-consistent` #fff). cx's 4th stock mod `primary` (blue, no DS equivalent)
  is left **unexposed & unreconciled** (Button `secondary` precedent).
- **§6 base-slot reconciliation — theme var FIRST, raw CSS only where none exists.**
  Checked the `cx-theme-variables` package (`ThemeVariables.ts` variableMap +
  `presets/default.ts`) for every base slot before writing CSS (the theming ladder):
  - **box-shadow → theme var (ladder step 1).** There IS a `toastBoxShadow` key
    (→ `--cx-toast-box-shadow`); its default `var(--cx-overlay-box-shadow)` = `--shadow-50`
    BAKES IN the inset highlight the DS `cx/toast/box-shadow` effect lacks. So it's
    remapped in `themePreset` (src/index.tsx) to `var(--shadow-50-drop)` — NOT a raw
    override — breaking toast out of the overlay-shadow cascade. (The Tooltip solved the
    same case with a raw override even though `tooltipBoxShadow` exists too — that's an
    older, less-ladder-correct pattern; Toast uses the var.)
  - **color / font-size — NO dedicated toast var → raw CSS (ladder step 3).**
    `$cx-default-toast-color`/`-font-size` read the GLOBAL `--cx-theme-text-color` /
    `--cx-theme-font-size` (there is no `toastColor`/`toastFontSize` key). Default text
    must be `global/text-inverse` (inverts WITH the dark-translucent fill per mode; cx's
    global text is dark → unreadable), and the DS text is `text/label/sm` (13/16) while
    global `--cx-theme-font-size` is `--text-md` (14). Both differ from the app-wide
    default, so raw CSS in overrides/toast.scss is required. Mods keep white via
    higher-specificity `.cxb-toast.cxm-*` rules.
  - **gap / backdrop-filter — no cx slot at all → raw CSS.** 8px `gap` (DS lays the row
    out with gap = `cx-toast/padding`; cx toast has no gap) and the DS effect's 14px
    BACKGROUND_BLUR as `backdrop-filter: blur(var(--elevation-50-background-blur))`
    (box-shadow can't express it; Window/Dropdown precedent; a no-op on the opaque
    coloured mods). ⚠️ Write `-webkit-backdrop-filter` BEFORE the unprefixed one —
    lightningcss dropped the unprefixed declaration when it came first (Firefox/Chrome
    would lose the blur); the dropdown's webkit-first order is the safe one.
  - Verified in compiled CSS: base `.cxb-toast{…box-shadow:var(--cx-toast-box-shadow)…}`
    (the var, emitted as `--shadow-50-drop` by renderThemeVariables), the override rule
    `.cxb-toast{color:var(--color-global-text-inverse);gap:…;font-size:var(--text-sm);
    …;-webkit-backdrop-filter:…;backdrop-filter:…}`, and each `.cxm-{success,warning,error}`
    carrying the DS bg + white text (their inherited `border-color` is harmless — base
    `border-width` is 0).
- **§7 dropped props (WITH the user).** DS `showIcon`/`showClear` are Figma
  layer-visibility booleans → dropped; the alert-circle + close ✕ always render (DS
  default). The `icon` slot stays overridable (pass different children).
- **§6 icons.** Close ✕ reuses the already-registered DS `close` glyph. The leading
  info dot is a NEW DS glyph `alert-circle` (`src/icons/alert-circle.tsx`, node `43:2798`,
  Feather 16×16, `stroke`→`currentColor`, path verbatim), same on all four mods (render
  is truth — no per-mod icon).
- **🛑 P6 — DS specs NO hover/focus for the interactive close ✕; a11y default applied +
  flagged.** The Toast node shows only a resting look. The close control (live: a
  `<div role="button">` — house style avoids raw `<button>`) gets a neutral
  `hover:opacity-70` + the `--cx-theme-focus-box-shadow` focus-visible ring. **Routed to
  UI designer Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6). Same OPEN
  focus gap as Button/Accordion/Window/Breadcrumb. (Toast itself is a transient surface,
  correctly with no hover/active/disabled states — it is not a control.)
- **Overlay showcase (both static + live, chosen WITH the user).** Static swatches use
  `inline` + `animate={false}` so all four mods render in flow at once (Figma spec-sheet
  look); the live section fires real toasts into the fixed top-center toaster with
  `timeout={4000}`. Key mechanic: because `visible` is a BINDING, cx's own `dismiss()`
  resets the bound flag to false (Overlay.tsx explore()), so triggers are re-fireable
  and the ✕ dismisses by clearing the flag — no imperative `Toast.create().open()` needed.
- **Build green** (vite build 361 modules ✓, tsc clean on new files); **live visual QA
  pending** (no-self-browser-verify — user to verify translucent-Default blur, mod
  colours, dark mode, and the enter/leave animation).

### Telco `Alert` (`201:635` "Alerts, Tag & Toasts" page → Alert section `273:593` → frame `275:69`)

- **Extends the cx `Toast` overlay — decided WITH the user (revised).** First built
  standalone (kind-3, like `Card`); the user then directed that the Alert should open
  in the **standard alert position — top-center overlay — and behave like a toast /
  alert window**. So `Alert` is now a `createFunctionalComponent` that renders its DS
  banner content INSIDE a `<Toast styled={false}>`. The Toast supplies the top-center
  portal (toaster), enter/leave transition, `timeout` auto-dismiss, and the re-fireable
  `visible` binding; **`styled={false}`** drops the `.cxb-toast` pill chrome (bg / shadow
  / border / radius / font — gated by `Widget.prepareCSS`, which only runs when
  `styled`) so ONLY the DS `.alert` styling paints. cx has no inline-banner widget and
  `MsgBox`/`Window` are modal, so `Toast` (the DS sibling) is the right overlay vehicle.
- **`open`, not `visible` (a `createFunctionalComponent` gotcha).** The factory RESERVES
  `visible` (`createFunctionalComponent.tsx` deletes it from innerProps and uses it to
  gate the wrapper), so a `visible` prop would gate the whole component, not the inner
  Toast — breaking the overlay's re-fireable dismiss. The trigger binding is exposed as
  **`open`** and forwarded to `Toast.visible`; the ✕/`timeout` dismiss then resets the
  bound flag (cx `Overlay.explore()` wires `instance.dismiss`), so each trigger re-fires.
- **`inline` static swatches BYPASS Toast (crash fix).** First tried as `<Toast inline>`
  — it crashed on mount with `Cannot read properties of undefined (reading 'style')`: an
  inline Toast never creates a container element, yet `Toast.overlayDidUpdate` (and
  `overlayWillUnmount`) dereference `el.style` (`el = containerEl || parentEl` = undefined)
  whenever `animate` is on (default true). So the component **branches on `inline`**:
  `inline` renders a plain in-flow `<div class="alert">` (no Toast at all); the overlay
  path (`<Toast styled={false}>`) is taken only for the real top-center alert. Avoids the
  fragile inline-Toast path entirely.
- **`styled={false}` also drops `pointer-events` (✕ wouldn't close).** The toaster
  sets `pointer-events: none` (so it never blocks the page behind it) and cx's
  `.cxb-toast` re-enables `pointer-events: all`. With `styled={false}` there is no
  `.cxb-toast`, so the whole overlay was click-through and the ✕ did nothing. Fixed with
  `pointer-events: auto` on `.alert`. → *Lesson: `styled={false}` strips the ENTIRE base
  rule, including functional bits (pointer-events), not just the visual chrome — re-add
  what you still need.*
- **`.alert` needs an explicit `width` in the toaster.** The toaster is a shrink-to-fit
  flex column (align-items center), so the `flex: 1 0 0` body/text columns have no width
  reference and collapse to min-content. Set `width: 24rem` (384px, grid-aligned;
  `max-width: 100%`). No DS width token exists — the master is 242px, the Examples
  full-width, neither a token — so a standard alert width was chosen; overridable via
  `className`.
- **Three mods only — NO Default/Neutral.** The DS `Mod` axis is `Danger` (`275:83`) /
  `Warning` (`3004:9140`) / `Positive` (`3004:9150`). Since it is a custom component
  (not a cx widget), mods are static modifier classes (`.danger.alert` etc.), not a §4
  cx-mod collision. Each mod: fill = `{mod}/background-subtle`, and the whole banner
  (icon + text + ✕) takes `{mod}/text` via `color` inheritance + `currentColor`.
- **Token typos kept verbatim.** The DS ships `danger/background-subtle` under the
  misspelling **`sublte`** and the entire warning family under **`warrning`** (double-r);
  our token layer preserves both (`$color-danger-background-sublte`,
  `$color-warrning-*`). All six tokens (3× text + 3× background-subtle) are present and
  mode-reactive — no gap, unlike Accordion's `strong/border`.
- **§7 dropped props (WITH the user).** DS `showIcon`/`showTitle`/`showText` are Figma
  layer-visibility booleans → dropped; `title`/`text` render only when passed (presence
  is the signal, plain-prop ternary — NOT the forbidden `&&`). `icon` defaults to the DS
  `alert-circle` and stays overridable. DS `showClose` → modelled as the **behaviour**
  it implies: the ✕ renders only when an `onClose` handler is given (dismiss is consumer
  intent). The component does NOT self-hide — the consumer owns `visible` (the showcase
  gates each alert on a `PrivateStore` flag the ✕ clears).
- **§6 icons — both reused, no new glyph.** Leading dot = the already-registered DS
  `alert-circle` (`43:2798`, same as Toast); close ✕ = the already-registered `close`.
  Both `currentColor`, sized `size-4` (16px) like Accordion/Toast. Nothing new to register.
- **§6 geometry snap.** DS outer gap is a raw **10px** (off the token scale: …6/`space-15`,
  8/`space-20`, 12/`space-30`…) → snapped to `$space-20` (8px) per the grid-snap rule. All
  other metrics are exact DS tokens (radius/sm 10, radius/xs 8 on the ✕, space/05 2 outer
  pad, space/15 6 body/✕ pad, space/10 4 icon-gap, space/05 2 title-gap; 13/16 Inter,
  600 title / 400 body).
- **🛑 P6 — DS specs NO hover/focus for the interactive close ✕; a11y default applied +
  flagged.** The three variant frames show only a resting look. The ✕ (a `<div
  role="button">` — house style avoids raw `<button>`) gets a neutral `:hover{opacity:.7}`
  + the `--cx-theme-focus-box-shadow` `:focus-visible` ring (same treatment as the Toast
  ✕). **Routed to UI designer Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6).
  Same OPEN focus gap as Button/Accordion/Window/Breadcrumb/Toast. The banner itself is
  not a control — no hover/active/disabled.
- **Showcase.** Two sections: **Static reference** (each mod rendered `inline` so all
  three show in flow at once — the spec-sheet look) and **Live — top-center overlay**
  (one button PER MOD; each sets a `$local` flag → `open` → the alert portals to the
  top-center toaster with `timeout={4000}` + a ✕ that clears the flag — re-fireable).
- **Build green** (vite build 363 modules ✓; compiled `.alert*` CSS verified per mod —
  `.danger.alert{background-color:var(--color-danger-background-sublte);color:var(--color-danger-text)}`
  etc., `width:24rem`, 8px gap, `:focus-visible` ring). **Live visual QA pending**
  (no-self-browser-verify — user to verify mod colours, the top-center overlay position,
  enter/leave motion, dark mode, and the ✕ / timeout dismiss).

### Telco `Tag` (`201:635` "Alerts, Tag & Toasts" page → Tag section `201:636` → set `204:654`)

- **Kind-3 (custom component), standalone — no cx widget.** cx ships no Tag / Chip /
  Badge widget, and a tag is pure presentation (no overlay/portal/interaction to
  reuse), so — unlike `Alert` (which extended `Toast` for overlay behaviour) — it is a
  plain `createFunctionalComponent`, like `Card` / `Breadcrumbs`. `components/tag/`
  (`index.tsx` / `index.scss` / `model.ts`) + `showcase/entries/tag.tsx` + one registry
  line; SCSS chained via `components/index.scss`.
- **Four mods, `Default` is the base.** DS `Mod = Default` (`201:638`) / `Positive`
  (`1206:3161`) / `Warrning` (`204:655`) / `Danger` (`204:664`). Custom component →
  static modifier classes (`.positive.tag` etc., mod before block), NOT a §4 cx-mod
  collision. Each mod: fill = `{mod}/background-subtle`, and the whole chip (dot + label)
  takes `{mod}/text` via `color` inheritance + `currentColor`. `Default` fill is
  `strong/background-active` (#0202030f) + `global/text` — the DS render binds
  `strong/background-active`, NOT the cx tag component token
  `--cx-input-tag-background-color` (= `strong/background-indent`); render is truth.
- **DS mod-name typo `Warrning` FIXED in the code prop (`"warning"`); token keeps the
  DS spelling.** Same convention as Alert: prop/class say `warning`, the underlying
  token stays `--color-warrning-*`. Danger fill token keeps the DS `sublte` misspelling
  (`$color-danger-background-sublte`). All eight tokens (Default bg + 3× bg-subtle + 4×
  text) present & mode-reactive — no gap.
- **§7 dropped prop + the leading-dot decision (CONFIRMED WITH THE USER).** DS exposes
  `showIcon` (layer-visibility toggle) + an `icon` slot defaulting to a "Dot Circle"
  glyph. `showIcon` dropped. The dot itself was the judgment call — placeholder (like
  Button's alert-triangle) vs an intentional status dot — and the user chose **semantic
  status dot, default ON**: the dot renders by default in the mod's text colour, and
  `icon` overrides it. Content-prop presence is the signal; no boolean.
- **Status dot is a CSS circle, NOT an icon (corrected — user feedback).** First
  wrongly registered as a cx icon `dot-circle` (`src/icons/dot-circle.tsx`). **Removed.**
  A filled disc is a CSS primitive (`border-radius: 50%` + `background-color:
  currentColor`), and — the general rule the user restated — **if a glyph is not on the
  DS Icons page (`41:68`), it should not be a registered cx `Icon` at all.** Now a plain
  `<span class="tag_dot" aria-hidden>` sized `space/20` (8px; DS disc is off-grid 10px →
  snapped per §6), `currentColor` inherits the mod colour + dark mode. See memory
  `icons-only-from-figma-icons-page`.
- **§6 geometry — all exact DS tokens, no snap needed.** radius/xs 8, py `space/10` (4) /
  px `space/15` (6), gap `space/10` (4), label 13/16 Inter medium (font-size via the
  `cx-input/tag-font-size` component token, line-height/sm 16, weight/medium 500),
  overflow-clip → `overflow: hidden`.
- **NOT interactive — P6 does not apply.** The DS node has no `State` axis (no
  hover/focus/active/disabled) and no ✕. It is a static status label, so no interactive
  states are shipped and none are missing from the DS — nothing to flag to the designer
  (contrast Button/Alert/Breadcrumb, which have interactive sub-elements).
- **Showcase.** Two sections: the four mods in a row (Default / Positive / Warning /
  Danger, each with its default status dot) + a `Custom icon` demo overriding the dot
  with `<Icon name="check">`.
- **Typecheck clean** (my files add zero `tsc` errors; the 8 remaining are pre-existing
  in checkbox/dropdown/menu/toast/index.tsx). **Live visual QA pending**
  (no-self-browser-verify — user to verify the four mod colours, the status dot, the
  `icon` override, and dark mode).

### Telco `Avatar` (`405:1404` "Avatars" page → set `275:179` "Ellipse 1" + `User Block` `275:198`)

- **Kind-3 (no cx widget).** cx ships no Avatar / Image / Badge / Chip widget, and an
  avatar is pure presentation (no overlay/portal/interaction to reuse) → standalone
  `createFunctionalComponent` in `components/avatar/`, like `Tag`/`Card`. No name
  collision (cx has no Avatar) → files/id/export all `avatar`.
- **Two DS assets, two components (decided with the user).** `Avatar` (the 40px circle,
  set `275:179`, `Circle = Image | Initial`) + `UserBlock` (`275:198` — avatar beside a
  2-line text column, gap `space/30` 12, `items-start`, Title semibold over Name
  regular). `UserBlock` composes `Avatar` and forwards its content-driven props.
- **§7 content-driven variant (confirmed with the user).** The Figma `Circle = Image |
  Initial` variant is an authoring artifact, dropped as a prop. Presence of `image` →
  photo variant; omit `image` + pass `initials` → initial variant (the `Tag` `icon ??`
  precedent — static config props, not store binds).
- **✅ Initial circle fill = `canvas/background-active` (#efeff0), and there is NO border.**
  *(Corrected 2026-07-30 — the earlier entry here claimed the fill was UNBOUND and that the
  ellipse bound a `global/border` stroke; both were wrong.)* Re-inspected the DS node:
  `get_variable_defs` on the Initial ellipse `275:181` returns exactly
  `{"canvas/background-active":"#efeff0"}` — a bound fill, no stroke variable — and the
  render shows a flat circle with no ring. The shipped code had swapped these: it painted
  `strong/background-active` as the fill **plus** a 1px `global/border` ring, so the
  visible circle colour came from the border token. Now: `background-color:
  $color-canvas-background-active`, no `border`. **No DS gap here, nothing to route to the
  designer** on this axis.
- **Metrics (all DS tokens).** Size 40 (`space/80`), radius 50%, no border on either
  variant; initial text `font/size/md` 13 · `line-height/md` 18
  · `weight/regular` 400 · `global/text`. UserBlock: gap 12 (`space/30`), text-col gap 2
  (`space/05`); Title `weight/semibold` 600 (`text/title/sm`), Name `weight/regular` 400
  (`text/body/md`).
- **NOT interactive — P6 does not apply.** The DS node has no `State` axis (no
  hover/focus/active/disabled). Static presentation, so no interactive states are shipped
  and none are missing — nothing to flag on that axis (the DS gap above is a *token* gap,
  not a *state* gap).
- **Showcase.** Variants row (Image + Initial) + UserBlock row (photo + initial). The
  demo "photo" is an inline SVG-silhouette data-URI `<img src>` (durable — no expiring
  Figma export URL, no network dependency).
- **Build clean** (`vite build` — 367 modules, my files add no errors; the
  `--cx-wheel/…` Tailwind warning is pre-existing). **Live visual QA pending**
  (no-self-browser-verify — user to verify the circle sizes, the initial fill,
  UserBlock spacing, and dark mode).

### Telco `Status Icon` (`201:635` "Alerts, Tag & Toasts" page → section `4565:802` → set `4568:672`)

- **Renamed from the mis-named DS "Tree icons" → `StatusIcon` (decided with the user).**
  The DS name describes *where* it is used (leading adornment of a tree/list row), not
  *what* it is. The node is truth: the `Mod` axis is a **status** semantic
  (`Default | Positive | Warrning | Danger` — the same family as Tag/Toast/Alert), so the
  component + files/id/export are named `statusicon`. Nav label / h1 keep the human name
  "Status Icon". *(Considered `Node Status`; `Status Icon` won for matching the existing
  mod vocabulary.)*
- **🛑 DS typos — flag to the designer (Marko Sikirica).** The mod is spelled `Warrning`
  (this set) and `Pozitive` (sibling Toast set). Kept verbatim in the token layer
  (`--color-warrning-*`, as Tag/Alert already do) but FIXED in the code-facing prop
  (`mod="warning"`). Plus the component itself is mis-named "Tree icons". → route all
  three to the designer.
- **Kind-3 (no cx widget).** cx ships no Chip / Badge / status-icon widget → standalone
  `createFunctionalComponent` rendering a cx `<Icon>` inside a styled `<div>`, the same
  plain-`<div>` BEM pattern as `Tag` (variant = BEM mod class `[mod, "statusicon"]`, NOT
  the cx `mod=` prop — no `baseClass`).
- **Shape — a fixed two-chip pair (decided with the user; reversed once).** The component
  is always a neutral left "type" chip + a mod-tinted right "status" chip fused into one
  segmented pill — status never moves off the right, type never off the left, and the two
  are not independent chips. Modelled as the pair itself: two fixed slots `typeIcon`
  (left, neutral) + `statusIcon` (right, tinted); `mod` tints only the right chip. *An
  earlier pass modelled it as a single reusable chip + a `side="left"|"right"` prop to be
  composed twice — the user called it over-engineering (status/type positions are fixed),
  so it was collapsed to this fixed pair.*
- **Segmented corners — initially WRONG (all four rounded), fixed (pitfalls P9).** First
  build rounded all four corners of each chip. `get_design_context` on the variant
  (`4568:671`) showed each DS chip rounds only its **outer** corners (left = `rounded-tl`/
  `bl`; right = the same primitive mirror-transformed to `rounded-tr`/`br`) and is
  **square where they meet**, with a 1px `space/00` seam — so it is ONE segmented pill,
  not two lozenges. Miss cause: inferred geometry from `get_variable_defs` (`radius/xs: 8`,
  a value with no corner binding) + a 65×28 `get_screenshot` (square inner corners
  sub-pixel), never pulling `get_design_context`. Fix: the block `.statusicon` is a flex
  row (`gap: space/00`); `&_type` rounds only its left corners, `&_status` only its right.
  → drove new pitfalls **P9** + the mapping §1 geometry/composite-layout rules.
- **§7 — glyph is a swappable slot, no baked default.** All four mod variants render the
  SAME placeholder glyph (`Check circle`) + a fixed `List` type glyph — Figma placeholder
  content, not identity (cf. the Button placeholder-icon finding). So `icon` is a
  **required** content prop the consumer always supplies; the mod drives only the tint.
- **Mapping (mods, all reuse the Tag tokens).** Default → neutral base (no mod):
  `strong/background-active` fill + `global/text`. Positive/Warning/Danger →
  `{mod}/background-subtle` fill + `{mod}/text` (glyph inherits via `currentColor`).
  Metrics: chip `radius/xs` 8, py `space/15` 6 / px `space/20` 8 (→ the DS 32×28 box
  around a 16px glyph), glyph 16 (`space/40`).
- **Icons registered (4 NEW names, all on the Icons page `41:68`).** `check-circle`
  (`43:2879`), `x-circle` (`43:3349`), `list` (`43:3083`), `server` (`43:3213`) — exported
  via `download_assets`, tight-crop boxes re-based onto cx's 16-grid (square glyphs
  +0.53334 both axes; `list` per-axis x+1.2/y+3.2 as it is 13.6×9.6), `stroke` →
  `currentColor`, `stroke-width` 1.6. NEW registrations (not overrides) and none is used
  internally by a cx widget → no app-wide side effect. Reused the already-registered
  `alert-circle` for the warning demo.
- **NOT interactive — P6 does not apply.** The DS node has no `State` axis
  (no hover/focus/active/disabled) → static presentation, no interactive states shipped,
  none missing.
- **Build clean** (`vite build` — 373 modules, exit 0, my files add no errors; the
  `.p-px` Tailwind `Delim('/')` warning is pre-existing). **Live visual QA pending**
  (no-self-browser-verify — user to verify the four tints, glyph sizing/centring, the
  composed tree-row, and dark mode).

### Telco `Table` (`138:344` → Example `833:2473`) — CORE FLAT GRID (tracer slice)

- **Kind-2 (subtree) → cx `Grid`** (mapping table "Table+Row+Cell → Grid"). The DS
  "Table" is a full data-grid SYSTEM — actions toolbar (search / filter / refresh /
  config), sortable header, body (flat OR tree-grid), custom 8px scrollbar, footer
  (Pagination + page-size Select), and Filter Form variants (Hidden / In Dropdown /
  Aside), plus a Filter Tags row. **Scope decided with the user: CORE FLAT GRID only**
  (columns, sortable headers, selectable rows, cell density). Toolbar / footer /
  scrollbar / tree mode / filter forms are explicit later passes.
- **Sub-components drilled per-variant** (§1): Table Header Cell `1670:3642`
  (State Default/Hover/Active/Focus × Sortable T/F), Table Row `139:444`
  (State Default/Hover/Active × Selectable T/F + an "Item" card row), Table Cell
  `1932:3761` (Mod Default | Compact). Example composite `833:2473` read for wiring.
- **Reconciled in `theme/maps/grid.scss`** (verified in compiled `.cxb-grid*` CSS):
  - Header default → Inter Medium 500 / `--text-sm` 13 / `--leading-md` 18,
    `global/text`, **background transparent** (cx's grey `--cx-grid-header-background-color`
    stripped), `global/border`, padding `(space/10 + space/15) space/30` = **10/12** — the
    DS header cell has TWO vertical padding layers (outer `space/10` 4 + inner pill
    `space/15` 6 = 10), giving the DS's **38px** cell height (10 + line-height 18 + 10). (A
    first pass used only the inner 6 → header rendered 8px short; corrected.) `headerMode="plain"`
    on the widget drops cx's boxed-header th border (cx auto-picks `default` when a column
    is sortable — forced to `plain` for the DS borderless header).
  - Header Hover → `strong/background-hover`; sorted/sorted-hover (DS "Active") →
    `strong/background-active` (cx's `color-mix` header tints stripped).
  - Data rows → `--text-sm`, `global/border` divider (cx's td `border-top` = the DS row
    `border-bottom`, same line). Hover → `strong/background-hover`;
    **selected (DS "Active") → `strong/background-active` with text `global/text`** — the
    key §6 leak: cx-theme-variables ships an ACCENT-BLUE `selected` fill + inverse text
    (same as the List) → both nulled. `cursor`/`selected-cursor` box-shadow ring nulled
    (DS rows have no keyboard-cursor style).
  - **Row height = DS 36px** (render truth — a composed Table Cell `0:101` in Example
    `833:2473` reads `173.5 × 36`; the standalone flat Cell component `138:347` is only
    32px, and cx first rendered ~30px sizing by `leading-md` 18). Reconciled as
    `space/15` (6) padding + a `leading-lg` (24) line box + `space/15` (6) = **36**. The
    text is 13/18 but the cell's line box is the taller 24px slot. There is no 20px
    `leading` token, so the line box is driven by `leading-lg`/`space/50` — flag for the
    token layer (#5/#15).
  - Compact density (Table Cell `Mod=Compact` `1932:3762` = 24px = `space/05` 2 pad + a
    20px slot + 2): cx `Grid` has **no mods map** to merge into (block mods are hardcoded
    in Grid.scss) → applied as `mod="compact"` via a raw rule in `theme/overrides/grid.scss`
    (`.cxb-grid.cxm-compact .cxe-grid-data td.cxs-pad{padding-block:2px;line-height:20px}`).
    The `line-height:20px` (`space/50`) pulls the line box back from the default `leading-lg`
    24 to the DS 20px slot — else Compact would inherit 24 and render 2+24+2 = 28px.
- **Showcase `src/showcase/entries/table.tsx`** — two flat `Grid`s (Default + Compact
  density), 5 columns (Task / Start / End / Status / Tags), single-select
  `PropertySelection`, sortable columns with `sortField`/`sortDirection` bound +
  `clearableSort` (three-state unsorted→ASC→DESC→unsorted). Status/Tags
  are bound TEXT cells for the tracer; embedding `Tag` (DS cells hold Tag instances) is a
  composition pass — deferred (also: `TagProps.text` is typed `string`, so a per-row bind
  would need widening `Tag` first).
- **✅ Fixed in the QA pass (see `docs/agents/table-qa-findings.md`):**
  - **Sort indicator glyph.** cx's FILLED arrow swapped for the DS Feather STROKED
    chevron via `src/icons/sort-asc.tsx` (`Icon.register("sort-asc", …)`, path
    `M4 10L8 6L12 10`, stroke-width 1.6 — vertical mirror of the adopted DS `drop-down`
    chevron; "Chevron up" confirmed a DS component on Icons page `41:68`), wired in
    `src/icons/index.ts`. cx rotates it 180° for descending (→ chevron down), matching
    the DS "Active" state. Same render-time registry-override mechanism as `drop-down`.
  - **Header vertical separator.** DS separator (`2423:10706`: 1px × 26px `global/border`,
    inset `space/15` 6 top+bottom of the 38px cell) drawn as the `<th>`'s own background
    layer (a `linear-gradient` sliver, `background-size: 1px calc(100% − 2×space/15)`) in
    `theme/overrides/grid.scss` — moved OFF `::after` so both pseudo-elements stay free for
    the tint pill (`::before`) and the neutral sort icon (`::after`). Drawn on the RIGHT of
    every header cell except the last (between-column dividers only; DS models it on the
    LEFT edge, incl. before col 1).
  - **Row height** → DS 36px / Compact 24px (see the data-rows + Compact bullets above).
  - **Header tint shape** → the hover/sorted tint is now an INSET ROUNDED PILL (radius/xs
    8px, inset space/10 4px) instead of a full-cell fill. cx renders the header text
    straight in the `<th>`, so the pill is a `::before` (`isolation: isolate` on the th +
    `z-index: -1` → pill above the transparent cell bg, below text/icon); the map nulls
    cx's stock full-cell tints. Confirmed against the in-context render (the isolated node
    was misleading).
  - **Sort indicator — unsorted PAIR + geometry + three-state.** (1) Unsorted sortable
    columns now show the DS DIMMED up/down chevron PAIR (`global/text-subtle`): cx renders
    NO icon until sorted, so it's a masked `::after` (mode-reactive — the token is the
    colour, the SVG is only the mask) on `.cxs-sortable:not(.cxs-sorted-asc):not(.cxs-sorted-desc)`;
    it disappears when the column sorts and cx's single chevron takes over at the same spot
    (DS pair→single collapse). (2) Geometry: the DS anchors the 16px icon `space/30` (12px)
    from the cell's RIGHT edge — cx's `right:2px` is overridden to `12px` with a matching
    reserved right padding `calc(space/30 + icon-size + space/10)`. (3) Three-state cycle:
    `clearableSort` on both showcase `Grid`s → click cycles unsorted → ASC → DESC → unsorted.
- **🛑 STILL OPEN / flagged to the designer (Marko Sikirica) — do NOT treat as done:**
  - **Header FOCUS ring** (DS `5001:2478`: **active fill `strong/background-active` +**
    2px `global/text-accent` #0c7279 ring + 1px surface gap) —
    cx grid headers aren't keyboard-focusable, so no state carries it. Un-reconciled (same
    OPEN focus class as Button/Accordion/List).
- **Build clean** (`vite build`, exit 0, 375 modules incl. the new `sort-asc` icon;
  `table.tsx` + `theme/*/grid.scss` + `icons/sort-asc.tsx` add zero TS/SCSS errors —
  remaining `src/` TS errors are all pre-existing in other entries). **Live visual QA
  pending** (no-self-browser-verify — user to verify the tints, sort chevron, separator,
  36px rows, selection, and dark mode against the Example).

### Telco `Wizard` (`1789:8595` section → container `1809:8616` `Orientation=Horizontal` over `Wizard Step` `1808:8604`/`1789:8601`/`1789:8599`, `State = Previous | Current | Next`)

- **The DS "Wizard" section is TWO components, not one.** The container has
  `Orientation = Horizontal | Vertical`, but each orientation holds a fundamentally
  different child: Horizontal → a progress **stepper** (`Wizard Step` badges); Vertical →
  an activity/event **log** (`Vertical wizard` rows, mapped separately as `Timeline`
  below). Split into two components — one `orientation` prop swapping the entire child
  model would be a §7 identity toggle. Names chosen with the user: `Wizard` (horizontal,
  keeps the DS name — no cx collision) + `Timeline` (vertical). Both **kind-3** (no cx
  stepper/timeline widget in the full `cx/widgets` inventory), pure presentation → standalone
  `createFunctionalComponent` + `Repeater`, no widget behaviour to extend.
- **Data-driven (`steps[]` + `Repeater`), state derived from `activeStep` (§7).** The DS
  `State` variant (Previous/Current/Next) is a Figma authoring artifact — in cx "which step
  is current" is one bound `activeStep` index; earlier steps compute **previous**
  (completed), the index-matched one **current**, later ones **next**. Mirrors the
  Breadcrumbs `activeIndex`/`computable` live-mode shape. The DS master's "3 / 3" badge
  numbers are placeholder content; real number = 1-based position.
- **Badge/label tokens (from `get_design_context` on `1809:8619`):** 24px circle
  (`radius/md` on a 24 box), 16px glyph. Previous → `positive/background` fill + white
  (`global/text-inverse`) **check** glyph, muted label. Current → `accent/background` fill +
  white number, **dark** `global/text` label (the only dark one). Next → `strong/background`
  fill + `elevation/30` shadow (`--shadow-30`, the same drop+inner-highlight composite as the
  Button neutral idle) + muted number/label. Row gap `space/40` (16), badge↔label `space/10` (4).
- **`check` glyph OVERRIDES cx's stock filled tick** with the DS Feather stroked "Check"
  (`43:2883`) — verified side-effect-free (no cx widget renders `icon="check"`: Checkbox
  draws its own inline mark, Radio uses only a `key="check"`), so scoped to this badge +
  Timeline `success`. Re-based onto the 16-grid with a `<g translate(1.8667 3.2)>` (glyph
  bbox (2.6667,4) minus the 0.8 stroke half-width), path kept verbatim (§6 excludes icons).
- **Non-interactive (matches the DS).** The DS specs only progress states — no
  `State=Hover`/`Focus`, no click target — so shipped as a display-only indicator (like
  StatusIcon); P6 (mandatory hover/focus) applies to *interactive* components. **Flagged to
  the user:** if step-click navigation is later wanted, the DS must first spec hover/focus →
  route to the designer (Marko Sikirica).
- **Build clean** (`vite build`, exit 0). Live visual QA pending (no-self-browser-verify).

### Telco `Timeline` (`1789:8595` section → `Vertical wizard` row set `3394:7474`, `Mod = Success | Error | Warning | Default`, assembled by vertical container `3400:108`)

- **Named `Timeline`, not "Wizard" (with the user).** Structurally an event log, not a
  step-wizard: each row is an independent status entry (own `Mod` + timestamp), joined by a
  connector line, with no "current step" pointer. Nav label keeps the DS wording ("Vertical
  Wizard"). Kind-3 (no cx timeline widget) → `createFunctionalComponent` + `Repeater`.
- **`mod` is genuine per-row DATA** (contrast the Wizard's single `activeStep`): every event
  carries its own outcome. Each mod → tinted 24px badge (`{mod}/background-subtle` fill +
  mod-accent glyph) + same-tint 2px connector line + a distinct glyph. Per-variant
  `get_design_context` + `get_variable_defs` (`3394:7473`/`3417:133`/`3417:119`/`3416:7385`):
  - `success` → **check**, `positive/background-subtle` chip, `positive/border` glyph.
  - `error` → **close** ✕ (reuses the existing DS `close` glyph, the row's plain "X"),
    `danger/background-sublte` chip, `danger/border` glyph.
  - `warning` → **circle** (`43:2903`, NEW), `warrning/background-subtle` chip,
    `warrning/text` glyph.
  - `default` → **clock** (`43:2907`, NEW), `strong/background-active` chip, `global/text`
    glyph.
  - Glyph colour is each variant's own distinct token (render-is-truth — the per-variant
    `get_variable_defs` bag), not guessed. DS token typos preserved (`warrning`,
    `danger/background-sublte`).
- **`circle` / `clock` register NEW** (cx ships neither) — re-based onto the 16-grid with a
  `<g translate(0.5333 0.5333)>` (centred 13.333² glyph, minus the 0.8 stroke half-width),
  paths verbatim (§6). No app-wide side effect.
- **Layout:** row `flex gap space/30` with the timestamp pushed right; graphic column
  (badge + `flex-1` line) `align-items:stretch` so the 2px line fills to the next badge; text
  block `gap 4` + `padding-bottom space/30` (the inter-row rhythm the line spans); `detail`
  is `white-space: pre-line` (DS puts extra lines as `\n` in the detail). Connector line
  drawn on every row except the last (`line` resolved in `buildRecords`; `visible` removes
  it on the last). heading/detail/date stay neutral `global/text-subtle` across mods.
- **Icon `name` is data-bound** (`<Icon name={{ bind: "$item.icon" }}>` — `Icon.name` is a
  `StringProp`), so one Repeater renders all four glyphs. Bound `class`-array leaf
  `{ bind: "$item.mod" }` resolves via the structured-prop mechanism to the mod state class.
- **Non-interactive read-only log** — no DS State axis, P6 N/A. **Build clean** (`vite build`,
  exit 0). Live visual QA pending (no-self-browser-verify).

### Telco `Aside Nav` (`2:103` "Navigation" page → section `41:1231`) + `Link` (section `187:801`)

Five DS assets, mapped together because the aside nav is one composed unit and the Link
sits on the same page. Two user decisions taken up front (`AskUserQuestion`).

- **`Nav Item` (`2:112`) / `Nav Group` (`1180:3206`) / `Nav Title` (`76:101`) /
  `Nav Separator` (`76:87`) → kind-3 catalog `components/nav/`, built ON cx `Link`
  (decided with the user).** The seed mapping table proposed `Menu`/`MenuItem` for these
  (row 69). **The node overruled the table** on two counts, so the row was split and
  rewritten (§1 "node wins — fix the doc"):
  1. **Hover tokens diverge.** DS Nav Item hover = `canvas/backgorund-hover` (**opaque**
     #f2f2f3 light); the already-shipped DS Menu Item hover = `strong/background-hover`
     (translucent ~3.5%). One `.cxb-menuitem` map cannot carry both, and scoping it would
     put two meanings on one selector.
  2. **"Active" means different things.** In the Menu entry above, Active ⟺ the *keyboard
     cursor* (cx moves it on focus). In a nav, Active is the **current route** — which is
     exactly what `Link` → `LinkButton`'s `href` / `url` / `match` resolve. Building on
     `Link` makes the DS state the real thing rather than a static highlight.
  Rejected third option (plain kind-4 markup): would have hand-rolled routing + a11y that
  `Link` already ships — against the §2 build-on-a-cx-widget hard rule.
- **`baseClass="navitem"` is the mechanism that keeps the two DS components apart.** cx
  `Link`'s block is `link`, and the DS *Link* component owns `.cxb-link` (accent colour +
  hover underline). Renaming the block on nav rows opts them OUT of those rules while
  keeping every routing behaviour, so nav styling lives entirely in this component's own
  `.nav_*` BEM block with **no cascade fight**. `activeClass="active"` surfaces cx's
  current-route state as a plain `.active` class for the same reason. Verified: the
  compiled CSS contains **zero** `.cxb-navitem` rules.
- **All four DS Nav Item states exist in the node** (Idle `2:109` / Hover `625:4066` /
  Active `2:113` / Focus `5001:2806`) → **P6 satisfied, no designer flag.** Focus is the
  Active *fill* **plus** a ring (`0 0 0 1px #FFFFFF, 0 0 0 2px global/text-accent`), so
  the fill is pinned on `:focus` (click or keyboard) and the ring is keyboard-only on
  `:focus-visible` — the same split already used by Menu Item and the Accordion header.
  The raw `#FFFFFF` gap is substituted with `surface-background` so it tracks light/dark
  (same policy + same open designer flag as the List/Calendar/Menu rings).
- **§7 props dropped:** `hasIcon` (layer-visibility — the `icon` prop's presence is the
  signal) and `chevronSpace` (a 16px empty alignment-preview layer, DS default `false`;
  only `NavGroup` renders a real chevron, into that slot). `State` on both the item and
  the group is interaction state — the group's `expanded` lives in a `PrivateStore`
  (`$local.expanded`), groups open **independently** because the DS encodes no
  single-open behaviour.
- **Chevron: rotate, don't duplicate.** The DS draws `chevron-down` (`43:2886`) collapsed
  and `chevron-up` (`43:2892`) expanded — the same symmetric Feather stroke mirrored — so
  the already-registered DS `drop-down` glyph is rotated 180° on the DS prototype motion
  tokens rather than shipping a second identical vector (§6 ⚠️: the rotation itself is
  prototype motion, invisible to the MCP static).
- **Container has NO gap; the rhythm is in the parts.** The DS group container stacks
  rows flush; `Nav Title` carries asymmetric padding (pt `space/30`, pb `space/10`) and
  `Nav Separator` its own `space/10` inset. Inventing a container `gap` would have
  double-spaced everything. Likewise **"Nav Group Items" (`76:257`) applies no indent**,
  so none was invented.
- **The separator is NOT a border.** `76:87` paints its 1px line with a radial gradient —
  an ellipse whose radii are 50% of the box on both axes — so it reads `global/border` at
  the centre and fades to nothing at both ends. Reproduced verbatim as a CSS
  `radial-gradient(ellipse 50% 50% at 50% 50%, …)` on a `::before`, not a `border-top`.
  → *A screenshot at native size makes this look like a plain hairline; `get_design_context`
  is what exposed the gradient (the P9 lesson, applied to a fill rather than a corner).*
- **`Link` (`187:801` → set `1789:7253`) → cx `Link` widget, leaf 1:1 (decided with the
  user).** Names agree, so no §2 naming deviation. This is a **different DS component**
  from "Link Button" (→ the app-added Button `mod="link"`); they stay on distinct
  selectors exactly as they are distinct nodes. Idle = `global/text-accent` at
  font/size/md 13 / regular 400 / line-height md 18, no underline; Hover = underline only.
- **cx `Link` emits only TWO rules** — `Link.scss`'s mixin writes `.cxb-link:hover` and
  `.cxb-link.cxs-active`, and **nothing else**: there is no `default` (or `focus`) slot in
  `$cx-link-state-style-map`. So the DS Idle look and the focus ring are raw CSS in
  `theme/overrides/link.scss` (ladder step 3) and only the hover underline lives in
  `theme/maps/link.scss`. (`Link` extends `LinkButton` → `Button`, but inherits none of
  Button's chrome: `Button.scss` only ever emits `.cxb-button`.)
- **§6 superset audit — one leak.** cx ships `active: (font-weight: bold)` on a
  current-route link. The DS defines no such state and specs regular 400 throughout →
  nulled to the DS weight. Verified in compiled CSS
  (`.cxb-link.cxs-active{font-weight:var(--font-weight-regular)}`).
- **🛑 P6 GAP — the DS `Link` defines NO Focus state** (`State = Idle | Hover` only). A
  link is interactive, so cx's `--cx-theme-focus-box-shadow` is applied as the a11y
  default on `:focus-visible` and **the gap is routed to the UI designer (Marko
  Sikirica)**. This is the one un-reconciled value in the pair.
- **New icon registered: `external-link`** (DS "External link" `43:2990`) — a NEW name
  (cx ships none), so it registers rather than overrides, and no cx widget renders it
  internally → no app-wide side effect. The exporter emits the glyph in its own 13.6-unit
  ink box while the DS centres it in a 16px frame, so the **`viewBox` origin carries the
  1.2 offset** (`viewBox="-1.2 -1.2 16 16"`) instead of the path being rewritten — the
  designer vector stays verbatim.
- **Restate/`PrivateStore` seeding gotcha (showcase).** `PrivateStore data={{…}}` is NOT a
  way to seed mutable local state: `RestateStore.parentDataCheck()` re-applies every `data`
  key whenever the parent store version bumps, and a write inside the sub-store notifies
  the parent — so a literal there reverts on the next click. The demo's starting route is
  seeded by a `Controller.onInit()` + `store.init()` instead. (`onInit` as a JSX prop is
  also mistyped in cx as 1-arg while it is invoked with `(context, instance)`.)
- **`StringProp`/`BooleanProp` must come from `cx/ui`, not `cx/src/core`** — the JSX widget
  configs resolve to `cx/build/ui/Prop` and the two declaration copies are structurally
  incompatible (same note already in `alert/model.ts`).
- **Build green** (`vite build`), no new `tsc` errors, and **live-verified in the browser**
  in light and dark: Active fill follows clicks, keyboard Tab shows the fill + teal ring,
  groups expand/collapse with the chevron flipping, separators fade, titles uppercase —
  matched against the DS render of `41:1231`.

#### Second consumer — the catalog shell's OWN aside nav (dogfooding)

The showcase shell (`src/showcase/index.tsx`) dropped its bespoke `.showcase_navitem` /
`.showcase_groupheading` CSS and now runs on this component family. Two things the DS
node could not have told us, both found by using it for real:

- **🛑 `PrivateStore` silently cuts a group's children off from the app store.** The
  uncontrolled `NavGroup` wraps its rows in a `PrivateStore`, which is an *isolated*
  `Restate` store — so a row inside a group reads the parent model as `undefined` and its
  writes never escape. Invisible in the component's own showcase (whose rows only bind
  `$local`), fatal for an app nav (clicking a grouped row moved the hash but not the
  selection). → `NavGroup` gained an optional **controlled** `expanded?:
  AccessorChain<boolean>`; supplying it drops the `PrivateStore` and keeps the rows in the
  caller's store. The uncontrolled path is unchanged, so the DS-faithful default still
  stands. *Lesson: a `PrivateStore` is not just "local state" — it is a store BOUNDARY, and
  every descendant inherits it.*
- **Row nesting depth ≠ DS grouping.** The shell's groups mirror the **Figma pages**
  each component was migrated from (`ShowcaseEntry.dsPage`), and a page contributing a
  single component stays a loose row rather than a one-item folder.
- **One icon registered: `folder` (`43:3021`)** — a group header gets it (a group = one DS
  page); leaf rows carry **no glyph**. A NEW name (cx ships none) → registers, not
  overrides; no cx widget renders it internally. The export is a tight-crop ink box,
  re-based onto the 16 grid by per-axis offset (x +0.5333 / y +1.2), landing on the
  canonical Feather-at-16 landmarks — verified numerically, not by eye. (A `box` glyph
  `43:2867` was registered for leaf rows first and then removed when the Examples page
  showed leaf rows carry none — deleted rather than left dead.)
- **🛑 Indent belongs to GROUP MEMBERSHIP, not to the missing icon — from the "Examples"
  page, not the component page.** The component master's Nav Group Items slot (`76:257`) is
  an empty slot and shows no indent, so the first build let every row sit flush. The DS
  **App Layout** aside (`0:1` "Examples" → `781:2506` → Aside `0:653`) shows the real
  intent: the "Resource modeling" group's children (`0:727` / `0:732`) sit at **`x=20`,
  width 180** — the whole row box moves in by `space/50` — while every loose row outside a
  group (`0:678`, `0:742`, `0:756`, `0:767`) is at `x=0`, width 200, icon or no icon.
  → `.nav_groupitems .nav_item { margin-left: $space-50 }` and nothing else. It is a
  `margin`, so the hover/active fill starts at the indent instead of bleeding back to the
  group edge, and nesting compounds by construction. *A component-page node tells you what
  the part is; the layout page tells you how it is USED — check both before concluding "the
  DS specifies no indent".*
  → **Correction (2026-08-05, user):** an earlier pass read this as *label-column
  alignment* and padded every **iconless** row left by `space/20 + space/40 + space/15`
  (`.noicon.nav_item`). Wrong on both ends: it indented loose iconless rows that the DS
  keeps flush, and it moved group children by 30 rather than 20. The rule the render
  actually encodes is the structural one — *inside a group* — so `noicon` is gone from the
  SCSS and from both markup sites. *Lesson: when two rules explain the same picture
  (`no icon` vs `in a group`), the one to keep is the one the geometry states directly —
  the frame offset — not the one inferred from where the text lands.*

### Telco `App Layout` (`626:4092` "Layout" page → frame `662:2918`, `Navigation State = Expanded | Collapsed | In Dropdown`)

The application shell, and the DS's canonical statement of the **surface + elevation
ladders** — so this entry is as much a token-semantics record as a component record.
Mapped as kind-3 `components/app-layout/`; the seed table's row said "custom markup
(`FlexBox` / `<div>`), layout" and **was rewritten** (§1 node-wins): the shell has a
fixed structure, a variant axis and five reusable slots, which is a component, not
ad-hoc markup.

- **The four levels are a NESTING LADDER, not a palette.** canvas (`canvas/background`,
  the page) → surface (`surface/background`, the main pane) → subtle
  (`subtle/background`, cards / `Section`) → overlay (`overlay/background`, floating
  layers). Read them as *depth*, never pick one by eye.
- **`overlay/background` is TRANSLUCENT** — `#fcfcfd` @ 87.5% light (`#fcfcfddf`),
  `#1b1c1d` @ 90% dark — and pairs with the `elevation/50` 14px BACKGROUND_BLUR. It
  composites to ≈`#fcfcfd` over `subtle`, so in a screenshot it looks like flat white
  and is easy to "simplify" to an opaque hex. **The alpha IS the scrim** — flattening it
  kills the behaviour. Figma's own fill tooltip states the 87.5%; trust it over the
  rendered pixel.
- **`strong/background` is NOT a level** — it is the interactive-control fill (buttons,
  inputs, rows). In light it *coincides* with `subtle` (`#fafafa`); in dark it diverges
  to a translucent tint (`#fcfcfd09`). Concluding "same hex ⇒ same level" from the light
  mode alone breaks dark mode. Same class of trap as §6 "omission ≠ none": the light
  render underdetermines the token.
- **Elevation, not colour, separates two things on the SAME level.** Proof inside this
  node: `Main` (`662:2334`) and `Main Header` (`662:2335`) both fill
  `surface/background`; the header reads as a header **only** because it carries
  `elevation/20` while the pane carries `elevation/10`. Reaching for a second fill, or a
  `border-bottom`, contradicts the node. Ladder as used here: `indent/10` (recessed) →
  `/10` (inset highlight ONLY, no drop — the `Main` pane) → `/20` (`Main Header`) → `/30`
  (standard Button, `cx/button/box-shadow`) → `/40` (`Floating Button`) → `/50`
  (overlays, + backdrop-blur). Every rung stacks the same `elevation/highlight` inset
  1px top edge.
- **The `Aside` (`653:2078`) has NO fill and NO border** — `get_variable_defs` returns
  only type/space tokens for it, no colour. It is level 0: the canvas showing through.
  The showcase shell had this **inverted** (aside filled `surface` + `border-r`, main
  bare) and had to be flipped. *A DS frame with no fill is a deliberate level-0 choice,
  not a missing value* — the mirror image of §6's "omission ≠ none".
- **`Main` rounds its TOP corners only** (`radius/md`, `rounded-tl/tr`) because both
  columns start at y=8 and **end exactly on the frame's bottom edge** (8 + 974 = 982) —
  there is no bottom inset; the pane bleeds off. Geometry justifies the radius; copying
  `radius/md` to all four corners would be wrong. Root padding is therefore
  `space/20 space/20 0`.
- **`get_variable_defs` AGGREGATES DESCENDANTS — it cannot tell you which node owns a
  token.** Querying `Main`, `Main Header` and the inner `row` returned overlapping sets
  and left `elevation/10` vs `/20` vs `/40` ambiguous. Resolved only by
  `get_design_context`, which emits per-element CSS. *Use `get_variable_defs` to learn
  which tokens are in play; use `get_design_context` to learn where they are bound.*
- **Two unbound raw values → reported, not snapped (§Q3 binding contract).**
  (1) header `row` (`2445:11210`) sets `gap: 10px` with no variable while every other gap
  in the frame is a bound `space/*` — implemented as the bound `space/20` (8) that the
  DS's own "Main Header Navigation" group uses; (2) the `Aside` width 200px has no DS
  token — written as a `12.5rem` literal with a comment, the same treatment the `Alert`
  width already gets. Both raised on issue #18.
- **Variants → props (§3).** `Navigation State` becomes TWO booleans, not one three-way
  enum: `collapsed` (`Collapsed` = true) and `panelOpen` (`In Dropdown`). Two booleans
  because the third state is *layered on* the second — the `In Dropdown` variant keeps
  the whole collapsed header and adds a panel to it, so it is never reachable except
  while collapsed. The collapse half of the toggle clears `panelOpen` with it.
- **The floating panel (`833:2975`) needed almost NO new CSS — and that is the finding.**
  Its whole surface (translucent `overlay/background`, `radius/md`, `elevation/50`, the
  14px backdrop blur, the `space/20` inset via `--cx-dropdown-padding`) is *already* the
  app-wide DS reconciliation of `.cxb-dropdown` (`theme/maps/dropdown.scss` +
  `theme/overrides/dropdown.scss`). Ladder rung 1: the panel is a cx `Dropdown` and
  inherits all of it. The component adds only the width and the internal column layout.
  **Re-specifying the fill here would have been the bug the issue warned about** — an
  opaque hex looks identical in a screenshot and silently kills the see-through.
- **`pad` is not on by default.** cx leaves the dropdown surface unpadded unless the
  widget asks for it, even though `--cx-dropdown-padding` is bound to the DS 8px. The
  node's inset only appeared once `pad` was set. An omission that reads as a token bug.
- **cx names dropdown placements by the direction the panel GROWS, not the edge it pins
  to.** `down-left` pins the panel's RIGHT edge and grows leftward; the flush-left drop
  the node draws is `down-right`. Got this backwards first and the panel appeared on the
  opposite side of the screen — visible immediately in the browser, invisible in code.
- **The header toggle CHANGES SHAPE between variants — easy to miss, and it is what
  makes the state usable.** `Expanded` (`662:2697`) has a single 34px `Button`;
  `Collapsed` (`662:2930`) and `In Dropdown` (`814:2910`) both replace it with the DS
  `Floating Button` — sidebar button + chevron half, chevron-DOWN shut, chevron-UP open,
  and the rest-state hairline between them disappears while open. Without the second
  half there is no way out of the collapsed state once the panel is the only navigation
  on screen, so this is a correctness point, not a decoration one.
- **Reported: the Floating Button chrome is DUPLICATED, not reused.** The catalog already
  ships that DS component as `components/split-button`, but it owns its dropdown
  internally — inside a `PrivateStore` and width-matched to the button — and both are
  exactly what this panel must not be (the panel holds the caller's own nav, and the DS
  gives it its own width anchored to the header). So the pill's card is rebuilt in
  `app-layout`. Worth an extraction pass if a third placement of it shows up.
- **A `Dropdown` declared inline carries NO store isolation.** This is what let the panel
  hold the caller's `nav` and `asideFooter` slots: it portals to the body but keeps the
  caller's store, so a nav row clicked *inside the floating panel* still writes the
  caller's own selection. Verified live. The isolation trap is `PrivateStore`, not the
  portal.
- **A focus-out overlay dismisses itself BEFORE the click on its own toggle — so a
  plain `store.toggle` re-opens it.** Pressing the chevron blurs the panel;
  `dismissOnFocusOut` fires on that blur, and on an unhurried real press that happens
  between `mousedown` and `click`. The click then reads an already-`false` flag and
  turns the panel back on, so it never closes from its own button. **Fast synthetic
  clicks beat the dismissal and hide this entirely** — it only reproduces under a human
  finger, which is exactly why it survived a scripted browser pass and was caught by the
  user. Fix: latch the flag in `onMouseDown` and have `onClick` act on *that* (`store.set
  (panelOpen, !pressedWhileOpen)`), not on the live value. Use a **block-bodied**
  `onMouseDown` — cx reads a returned `false` as "skip the default", and `store.get`
  returns a boolean. `components/split-button` has the same shape and is **not**
  affected (verified), so this is scoped to the layout rather than pushed into the
  shared component.
- **Focus on close lands on the header toggle, not on the chevron that opened it.** cx
  returns focus to the first focusable inside the related element, and the related
  element here is the whole header card (that is what makes the panel flush-left).
  Sensible, and reported rather than worked around — anchoring to the pill instead would
  move the panel off the pane's edge.
- **Reported AND snapped: the panel's 299px width.** Raw, unbound, and off the 4px grid.
  Shipped as `18.75rem` (300) with the 1px raised to design — the same call the `Alert`'s
  off-scale 10px gap got, not the `Aside`'s 200px treatment. *The deciding factor is
  whether the literal stays legible.* 200 → `12.5rem` reads as 200; 299 → `18.6875rem`
  reads as nothing, and five decimal places of precision on a value that was never
  precise is worse than the 1px it preserves. **When exact fidelity produces an
  unrecognisable number, snap and report — the literal has to be matchable against the
  node by eye, or it has stopped doing its job.**
- **`collapsed` is REQUIRED and cannot fall back to a `PrivateStore`** — unlike
  `NavGroup`'s `expanded`. Every region of this component is a caller-supplied slot, so
  an isolated sub-store would cut the caller's own nav/footer/content off from their
  model. *The `PrivateStore` idiom is safe only for components whose children are their
  own.*
- **`Main Header Content` (`1386:2968`) is `hidden="true"` in ALL THREE variants** — an
  optional second header row (a `global/border` hairline over a slot). Not rendered.
  §7 layer-visibility artifact, not a prop.
- **Header toggle = cx `Button` on `mod="hollow"`.** The DS node (`662:2697`) draws no
  fill, no border, no shadow — which is exactly the reconciled DS "Subtle" styling
  already carried by `hollow`. So hover/focus come from the themed widget: **P6 satisfied
  without a designer flag**, even though the node shows only the resting state. Verified
  in the DOM that `aria-label` / `aria-expanded` survive cx's `HtmlElement` prop
  forwarding and update reactively.
- **Icon:** DS "Sidebar" (`43:3231`, Icons page `41:68`) is a NEW registration (cx ships
  no `sidebar`). Export is a tight-crop 13.6×13.6 stroke-expanded box against a 12.5%
  inset → re-based onto the 16 grid with a flat +1.2 offset on both axes (§6 icon rule).
- **Adjacent sets in this frame are distinct future entries, not part of this component:**
  `Notifications` (`2445:11604`), `Spotlight` (`2452:12711`), `User Manu` (`662:4601`,
  DS spelling, `State = Idle | Hover | Active`) — all tracked on issue #18, and all
  three now shipped.
- **Both ladders are now inventoried per component** in `.claude/css-conventions.md`
  ("Surface-level inventory" / "Elevation inventory") — every fill and every shadow we
  ship, grouped by rung, derived from the shipped code rather than from the DS docs.
  Check it before styling a new component: if a similar one is already placed, match it
  instead of re-deciding by eye. Append to it whenever a component lands.

### Telco `Notifications` (`2451:12445` `Open=False`, as placed in App Layout `2445:11604`)

The header bell with its unread dot — the first of the three App Layout header/footer
components deferred by the shell pass (issue #18 → #20). Mapped as kind-3
`components/notifications/`, composing a cx `Button` rather than building from scratch:
the node's button half is *exactly* the DS "Subtle" resting look already reconciled onto
`mod="hollow"`, so reusing it also guarantees the bell and the sidebar toggle beside it
can never drift.

- **Finding the master needs `get_design_context`, not the page tree.** The set is not on
  the "Layout" page (`626:4092` lists only `App Layout` and `User Manu`), and
  `get_metadata` with no node id still lists only `Colors`. The master
  (`2451:12445`) surfaced from `get_design_context` on the *instance* — its emitted
  component name/props are the pointer back to the DS node. `search_design_system`
  confirms the family (component_set `Notifications`, component `Notifications Dropdown`,
  icon `Bell`) but returns component KEYS, not node ids; `list_file_components_for_code_connect`
  needs a Dev/Full seat we don't have. *Route to a master: design-context the instance.*
- **The node's own name is a scope signal.** The master is `Open=False`, and the DS ships
  a separate `Notifications Dropdown` component — i.e. there is a panel behind this bell.
  Confirmed with the user as OUT of scope for #20 and split into its own ticket, matching
  how the rest of #18 was sliced.
- **The "danger collision" was a false alarm — check WHERE the colour lands.** #20 was
  written expecting a §4 mod collision (DS `danger/background` vs cx's `danger` button
  mod). There is none: the red is on a **separate 8px circle**, not on the button, so no
  button styling is involved at all. (And cx's `danger` mod was already reconciled to the
  DS danger tokens in the Button pass.) *A shared token NAME is not a collision; a
  collision is two rules competing for the same element.*
- **Dot geometry is fully tokenised once you read it from the centre.** The DS pins the
  8px circle's top-left at (19, 17) inside the 34px button. Raw coordinates — but 17 is
  the box centre on both axes and 19 is that centre plus `space/05` (2), so it is written
  `top: 50%; left: calc(50% + #{$space-05})` with `width/height: $space-20`. **No unbound
  values, so nothing to report to the designer here** (contrast the App Layout's 10px gap
  and 200px aside width, which really are unbound → #24). *Try re-basing raw coordinates
  onto the element's own centre before declaring them untokenised.*
- **🛑 An icon-only cx Button must stay CHILDLESS.** The first cut put the accessible name
  in two `sr-only` spans inside the `Button`. cx adds `cxs-empty` (and drops the text-side
  padding) only when the button has no content at all — so even those zero-size,
  `position: absolute` children flipped it back to icon-plus-text padding: `padding-left`
  jumped 8 → 24 and **the glyph rendered 4px left of centre** (measured `left: 5` vs the
  toggle's `left: 9`). The box still measured 34×34, so the bug was invisible to a
  size check and to the eye. Fixed by moving the name to `aria-label` and the unread
  phrase out to a sibling `sr-only` live region. *Measure the GLYPH's offset, not just the
  button's box; and diff a new instance against an already-shipped one on the same mod.*
- **The live region must OUTLIVE the state it reports.** The unread phrase sits inside a
  `role="status"` span that is ALWAYS in the DOM; only the phrase inside it is `visible`-
  gated. A region inserted together with its text is announced unreliably — what screen
  readers act on is a persistent region whose contents change. The first cut put the role
  on the dot itself (which appears and disappears); corrected before commit.
- **P6 satisfied by the widget, no designer flag.** The node draws only the resting state,
  but hover / active / focus all come from the themed `hollow` map
  (`theme/maps/button.scss`) — verified in the browser: hover paints the DS Subtle fill,
  focus paints the standard ring. Same position as the App Layout toggle.
- **Icon:** DS "Bell" (`43:2855`, Icons page `41:68`) is a NEW registration (cx ships no
  `bell`). Export is a tight-crop 13.6×14.931 stroke-expanded box against a 12.5% x /
  8.33% y inset → re-based onto the 16 grid by +1.2 on x and +0.5333 on y (§6 icon rule).
- **Verified against the node by measurement, not by squinting.** Figma renders this node
  at its natural 34px and will not upscale, so the check was numeric: button 34×34,
  transparent fill, transparent 1px border, no shadow, `radius/md`; glyph 16px at (9, 9);
  dot 8×8 at (19, 17); dot fill `rgb(223, 45, 45)` = `#DF2D2D`. Every number matches the
  node exactly, in light and dark.

### Telco `Spotlight` (master `2452:12650`, as placed in App Layout `2452:12711`)

The header's search affordance — the second of the App Layout header components deferred
by the shell pass (issue #18 → #21). Mapped as kind-3 `components/search-button/`, wrapping
a **plain cx `Button` with no mod**.

- **The node is not what its name says, and the child list proves it in one call.** The
  ticket described "a search field the DS draws as a button". The master turns out to
  contain exactly ONE child — an instance of the DS `Button` — and its bound variables are
  identical *token for token* to `Button / Mod=Neutral, State=Idle` (`29:145`): same
  `cx-button/padding-x|y` 8, `border-radius` 8, `border-width` 1, `background-color`,
  `cx/button/box-shadow`, `font-size|weight|line-height`. There is no caret, no
  placeholder and no value anywhere in the node. So it is not "a field styled as a
  button" — it is a button, whose contents happen to be a magnifier and a `⌘K` hint.
  *Diff a suspicious node's variable set against the candidate variant's; identical sets
  settle the "which widget is this really" argument without any judgement call.*
- **The code is named after the widget, the catalog after Figma.** Because of the above,
  the folder/export are `search-button` / `SearchButton`, while the nav row and the page
  heading still read "Spotlight". Presented to the user together with the base-widget
  choice and confirmed before any code was written (the §-order the ticket asks for:
  never make the name swap silently, and never make it separately from the widget
  decision that causes it).
- **Zero component CSS for the look — one rule for the geometry.** Fill, border, radius,
  elevation, text and every interactive state come from the base (no-mod) button map,
  already reconciled to DS Neutral in the Button pass. The ONE thing the map cannot reach
  is where cx puts the glyph: `Button.scss` hard-codes the icon at `left: padding-x / 2`
  and indents the text by `padding-x + icon-size`. At the DS's 8px padding that lands the
  glyph 4px from the border and the hint at 24px — a left edge 4px tighter than the right
  and a button 4px narrower than the node (56 vs 60). The DS is symmetric: 8 + 16 glyph +
  `space/10` gap + hint + 8. Corrected in the component's own block as
  `padding-left: calc(padding-x + icon-size + space/10)` and `.cxe-button-icon { left:
  padding-x }`. *That geometry lives in the mixin, not in a map, so the theming ladder
  has no map rung for it — raw CSS scoped to the block is rung 3, and correct.*
- **Icon:** DS "Search" is an OVERRIDE, not a new registration — cx already ships `search`,
  but as a FILLED magnifier on a 32 grid, against the DS's Feather stroked outline. Export
  is a tight-crop 13.6×13.6 stroke-expanded box against a 12.5% inset on every side →
  re-based onto the 16 grid by +1.2 on both axes (§6 icon rule). No cx widget renders
  `search` internally, so the override is app-wide but reaches only explicit call sites —
  which is why the Button showcase's own icon examples now draw the DS glyph too, an
  intended side effect.
- **P6 satisfied by the widget, no designer flag.** The Spotlight master is variant-less —
  it draws the resting look and nothing else. But the DS Button set ships `Mod=Neutral` in
  Idle, Hover (`324:101`), Active (`470:5217`), **Focus (`5582:9671`)** and Disabled
  (`98:136`), and the base map already carries all five. Verified in the browser: hover
  lifts to `--shadow-40`, focus paints the standard ring, press flattens. *A variant-less
  master is not automatically a designer gap — check whether the widget it is an instance
  OF defines the states.*
- **The visible text is a terrible accessible name.** `⌘K` is the button's only text, so
  the name is carried by `aria-label="Search"`. The `⌘` glyph is Mac-only, which is why
  the hint is a bindable prop rather than a constant — an app that knows its platform
  passes `Ctrl+K`.
- **Header order comes from the node's coordinates, not from taste.** In the App Layout
  header the DS puts Notifications at x=1168 (w 34) and the Spotlight at x=1212 — bell
  first, search button outermost, 10px apart. The catalog shell mirrors that order. (The
  10px gap is the same unbound value already reported for this row → #24; the shell keeps
  `gap-2`.)
- **Verified against the node by measurement.** Live button 60.78×34 (the node's 60×34; the
  0.78 is the browser's `⌘K` advance width vs Figma's), padding `8 / 8 / 8 / 28`, glyph
  16×16 at `left: 8`, radius 8, 1px transparent border, fill `rgb(250,250,250)` =
  `#fafafa`, text `rgb(5,5,5)` = `#050505` at 13/16/500 Inter, shadow
  `rgba(2,2,3,0.075) 0 0 2px 1px` + inset `rgba(252,252,253,0.95) 0 0 0 1px` — the
  `elevation/30` + `elevation/highlight` composite the node binds. Checked in light and
  dark.

### Telco `User Manu` (`626:4092` "Layout" page → frame `662:4601`, `State = Idle | Hover | Active`)

The sidebar's profile row, the third App Layout component deferred by the shell pass
(issue #18 → #22). Mapped as kind-3 `components/user-menu/`, composing `Avatar`.

- **The DS name is a typo, and the code does not carry it.** The layer is spelled "User
  Manu". Folder/export are `user-menu` / `UserMenu`; the catalog nav row keeps the Figma
  spelling so the node stays findable. Same split as Spotlight → `SearchButton`, and again
  presented to the user *before* any file was created.
- **"We already ship the static half" turned out to be half true — measure before you
  reuse.** `UserBlock` (`275:198`) and this row look like the same thing in a screenshot,
  and are not: gap `space/30` (12) vs `space/10` (4), top-aligned vs centred, `space/05`
  (2) between the two lines vs flush. Reusing `UserBlock` would have meant overriding
  three of its layout rules from the parent block — so the user picked a sibling component
  over `Avatar` instead, and `UserBlock` is byte-for-byte untouched (verified live: still
  12 / flex-start / 2). *Two DS nodes drawing "an avatar and two lines of text" are not
  automatically one component. Diff the auto-layout numbers before deciding.*
- **The states are a fill swap and nothing else.** Idle draws NO fill at all — the sidebar
  canvas shows through, exactly as the App Layout `Aside` does one level up. Hover is
  `canvas/backgorund-hover` (DS typo preserved), Active is `canvas/background-active`.
  No border, no shadow, no text-colour change, no press shift moves between the three, so
  the §6 omission pass pins `background-color: transparent`, `border: none` and
  `box-shadow: none` on the base rule rather than letting anything leak into the states.
  Identical fill ladder to the Nav Item rows directly above it in the same sidebar.
- **🚩 P6 — the DS ships NO focus state, and this one IS a designer gap.** The set is Idle
  / Hover / Active. The row carries the catalog's standard keyboard ring (1px
  `surface/background` gap + 2px `global/text-accent`, `:focus-visible` only), which is
  **our invention, not a DS reading**. Flagged in the showcase entry, in the PR, and routed
  to Marko Sikirica. Unlike the Nav Item — which has a real DS Focus variant showing fill
  *plus* ring — plain `:focus` adds no fill here: with no variant to read, we ship the a11y
  minimum and invent nothing further. *Contrast with Spotlight: a variant-less master whose
  base widget defines the states is NOT a gap; a set that enumerates states and omits focus
  IS one.*
- **`Active` means "menu open", and the menu is out of scope.** The Active variant parents
  a `Dropdown` (`662:4618`, 200px) holding two Menu Items — **Light Theme** and **Dark
  Theme** — so in the DS this row is the theme switcher, not an account link. The ticket
  scopes us to the row, which reports its press through `onClick`; the overlay is the
  caller's. The catalog shell wires that press straight to its light/dark flip and drops
  the old toggle button, so the footer now matches the DS (one row, nothing else) and the
  row's second line doubles as the mode readout. `canvas/background-active` is therefore
  mapped to `:active` (pressed) — the only piece of "menu open" this component owns.
- **Not a raw `<button>`.** House style, and the same call the Accordion header makes: a
  `<div role="button">` with `tabIndex` and an Enter/Space handler. The cx `Button`
  widget's own box (fill, border, radius, `elevation/30`, press shift) would have to be
  unwound rule by rule to reach a fill-less row wrapped around a 40px avatar.
- **`title` / `name` are bindable here, unlike `UserBlock`'s plain strings** — the
  signed-in user's details normally live in the store, so they are `StringProp` rendered
  through `text=` rather than JSX children.
- **Verified against the node by measurement.** Live row 56px tall, padding 8 all round,
  gap 4, radius 10, `align-items: center`, avatar 40×40, text column 36 high (2 × 18) with
  no gap, 13/18 with the title at 600 and the name at 400, idle background
  `rgba(0,0,0,0)`. Hover and press paint the two canvas shades; Enter and Space both fire
  the handler and Space does not scroll the page; the focus ring renders
  `0 0 0 1px surface, 0 0 0 2px accent`. Checked in light and dark.

### Telco `Panel Header` (page "Page Header" `1883:3867` → set `1878:3849`)

- **Kind-3, and the rare STANDALONE build (decided with the user).** The set is a bare
  page-title block: heading, collapse button, an open slot filling the rest of that row,
  a grey subtitle, an open content block. cx ships nothing like it — `Section` is a card
  with a header slot (it would drag in a fill, radius, shadow and padding the DS header
  does not have) and `Heading` is only an `<h*>` wrapper that fights putting the button
  beside the title. Presented both alternatives per the kind-3 rule; the user chose
  standalone. Only the collapse button reuses a widget: a cx `Button` on `mod="hollow"`
  (the reconciled DS "Subtle" styling), which is what supplies its hover + focus ring.
- **Naming.** cx has no widget by either candidate name, so there is no collision. The
  user chose the DS component name — `panel-header/`, export `PanelHeader`, registry id
  `panel-header` — over the DS *page* name ("Page Header") and the layer text ("Page
  Heading"). Nav label and h1 stay "Panel Header".
- **One axis, two variants, no interaction states.** `Collapsed = True` (`1878:3850`) /
  `False` (`1874:3544`). Collapsing hides **the subtitle and the content only** — the
  heading row and its button stay put and the chevron flips from up (⌃) to down (⌄).
- **Prop surface (§7).** `showPageHeading` / `showPageSubheading` → **dropped**
  (layer-visibility: passing the text is the signal, omitting it renders nothing).
  `showCollapseButton` → kept as **`collapsible`**, real consumer intent, exactly as the
  catalog `Section` treats `isCollapsible`. The `Collapsed` variant → **dropped as a
  prop**; internal interaction state in a `PrivateStore` as `$local.collapsed`
  (Accordion/Section precedent). Net props: `title` / `subtitle` / `titleSlot` /
  `children` / `collapsible` / `className`.
- **`PrivateStore` only when `collapsible`** — the same load-bearing decision the
  `Section` entry documents. `Restate` isolates the store and nothing is passed through
  `data`, so a non-collapsible header renders WITHOUT a sub-store; that is what lets
  consumers put store-bound content in the slots.
- **No surface, no elevation.** Both variants have **no fill, no border, no shadow** —
  the block inherits whatever surface it is dropped on, so it takes no rung on either
  ladder and there was nothing of cx's to strip (the standalone build ships no default
  superset). Its only own geometry is `padding-left: space/20` (8px) on the root, a real
  bound value in the node, kept as-is. The showcase therefore nests every demo in a
  `Section` so the header has something visible to sit ON.
- **P6 mandatory states — satisfied without a designer gap.** The node shows only
  resting states, but the sole control is the themed cx `Button`, which already carries
  default/hover/focus. The heading text is not a click target (the DS marks only the
  button as a control), so nothing else needs a state and nothing was invented →
  **no escalation to Marko**. *Same shape as Spotlight: a variant-less control whose base
  widget defines the states is not a designer gap.*
- **Collapse + chevron motion is prototype behaviour (§6 ⚠️).** The two stills say
  nothing about how the block opens; rather than read "no motion" from the MCP, the
  subtitle and content animate `height 0 ↔ auto` (via `interpolate-size`) on the DS
  prototype timing tokens (`--duration-base` / `--easing-standard`), matching the
  Accordion. Both blocks stay mounted so the change can animate, with `visibility:
  hidden` keeping collapsed content out of the tab order and the a11y tree. **OPEN:**
  confirm the prototype's own timing via the REST API when the file is next read.
- **Icons — two NEW registry names, no override (decided with the user).**
  `chevron-down` (`43:2885`) + `chevron-up` (`43:2891`), both from the Icons page
  `41:68`. `chevron-up` fills a real gap (cx ships no up-chevron). `chevron-down` is the
  **same vector cx already gets** through our `drop-down` override, registered again
  under its DS name so a call site meaning "chevron pointing down" can say so without
  borrowing cx's generic caret name — the user picked this over reusing `drop-down`.
  Neither name is read internally by any cx widget, so no app-wide side effect.
- **New DS text style bundled.** The heading is `text/title/md` (Inter 600, 20/28,
  `global/text`), which had no `@utility` yet → added `text-title-md` to `tailwind.css`
  per the one-utility-per-text-style rule. The showcase entries' own `<h1>`s still
  decompose it into atomic utilities; they predate the bundle and were left alone rather
  than migrated as a side effect.
- **Heading level is a judgement, recorded as one.** Renders `<h2>`: a panel header sits
  inside a page that already owns its `<h1>`, so `<h2>` keeps the outline honest without
  the component having to know its nesting depth.
- **🚩 Adjacent unmapped DS component: `Labeled Container`.** The "Example" frame
  (`1883:3881`) fills the content slot with three instances of it (a small grey label
  over a value). Not part of Panel Header — a future entry. The showcase approximates the
  shape with plain markup rather than pretending a catalog component exists.
- **Verified:** `tsc --noEmit` clean for every new file (the remaining `src/` errors are
  pre-existing, in files not touched here); `vite build` succeeds; the compiled CSS emits
  all eight `.panelheader*` rules plus `.text-title-md`. **Not yet checked in a browser —
  the user verifies.**

#### Addendum — composed into `Section` (a deliberate NON-DS addition)

The user asked why the Panel Header isn't the header of a `Section`, with its chevron
collapsing the whole panel. Checked against the nodes first, and the answer is that the
DS does not describe that pairing:

- **The DS draws Panel Header on a bare pane, not in a card.** Its own Example frame
  (`1883:3881`) is a plain **white** frame with 37/40 padding — no radius, border or
  shadow. That is the main content surface (our App Layout's `Main`), not a Section.
- **The two collapse metaphors differ.** DS Section (`131:269`) collapses **sideways**
  into a 42px rail with the title rotated; Panel Header's `Collapsed=True` keeps the
  heading row, button *and* title slot and drops only the subtitle + content. Neither
  folds a body below it, because neither owns one.
- So "Panel Header as Section's header, folding the section" is a **third behaviour in
  neither node**. The user chose to add it anyway (option "keep both"), knowingly.
- **Also recorded: the question that produced the standalone build was biased.** The
  Section option was framed as "use it as the base widget and strip its card" — a
  force-fit — and **composition was never offered**. The user's proposal was the better
  of the two Section readings and wasn't on the ballot. → *Lesson: when a widget could be
  a BASE or a CONTAINER, put both on the ballot; "force-fit onto X" is not the same
  question as "compose into X".*

**What was added** (both flagged in code as non-DS, both opt-in, nothing existing changed):

- `PanelHeader.collapsed?: AccessorChain<boolean>` — optional controlled flag. Omitted,
  the flag stays private per instance exactly as before (the DS reading); passed, no
  `PrivateStore` is built and the caller owns it, so a sibling can fold with the chevron.
- `Section.header?: ChildNode` — replaces the built-in header row wholesale. Ignores
  `title`/`icon`/`headerSlot` **and `collapsible`**: the rail control lives on the row
  being replaced, and two collapse metaphors on one panel would be incoherent.
- `Section.bodyCollapsed?: AccessorChain<boolean>` — vertical body fold, header stays.
  Controlled by necessity (the flag is shared with the header's chevron).
- The clip + transition are scoped to a `.foldable` class the component adds **only when
  the binding was passed**, so a section that never folds keeps its body unclipped — an
  unconditional `overflow: hidden` would have clipped in-flow content in every existing
  panel.

**🚩 Route to the designer (Marko Sikirica).** Ask whether Panel Header is meant to sit in
a Section. If yes, the DS is missing the composition *and* Section is missing a vertical
collapse; if no, this pairing stays a product-side extension and should not be read back
as DS truth.

**Follow-up — the composed form is now the HOUSE DEFAULT (user's call).** After seeing it
run, the user's verdict was that a page heading belongs in the panel's header, so the
composition is no longer framed as an exception: the showcase leads with
`<Section header={<PanelHeader/>}>` (the bare-pane form is demoted to a last "how the DS
draws it" demo) and the component docs recommend it. The provenance note stays in
`section/model.ts` — the DS still nests neither component in the other, so this must not
be read BACK into the DS as spec. Nothing about the DS-faithful standalone path changed;
both forms ship.

### Telco `Notifications Dropdown` (`2452:12593`) — the panel behind the header bell

The four-row panel the bell opens (#46). Mapped as kind-3 `components/notifications-dropdown/`,
composing cx `Dropdown` + `Menu`/`MenuItem` — almost no new styling, because the node is
the generic DS `Dropdown` (`2452:12589`) with DS `Menu Item` instances in its content
slot, and BOTH were already reconciled onto their cx widgets by earlier passes.

- **A master with no instance in the page tree is still findable — dump the Examples page
  and grep it.** `get_metadata` with no node id lists only `Colors`; the previous pass
  (#20) recorded "design-context the instance" as the route to a master, but there was no
  instance of THIS component anywhere near the header. Probing sibling ids fails two
  different ways (`not found` vs `invalid node selection … visible page`), which is not a
  signal to read into. What worked: `get_metadata` on the Examples page `0:1` — it
  overflows the token cap, and the tool **writes the whole dump to a file**. Parse that
  file (JSON `[{type,text}]`, `\n`-escaped — PowerShell `ConvertFrom-Json`, not `sed`) and
  grep it for the component name. `2452:12593` sits in its own showcase frame
  (`2464:7204`) on the Examples page, beside `Spotlight Modal` (`2452:12843`, which is
  #47's node — noted here so the next ticket does not repeat the hunt).
  *A component drawn nowhere on a screen is still drawn SOMEWHERE on the canvas.*
- **The composition was already built — check the theme before writing a line of CSS.**
  The panel's fill, 14px backdrop blur, `elevation/50` shadow, inner highlight, `radius/md`
  corners and 0 border come from `theme/maps/dropdown.scss` + `overrides/dropdown.scss`;
  the row's 8/8 padding, `radius/sm` corners, hover tint, current-row fill and teal focus
  ring from `theme/maps/menu.scss` + `overrides/menu.scss`. The whole component's SCSS is
  TWO rules — the panel width and the row gap. *When the DS composes two components you
  have already reconciled, the new work is the composition, not the styling.*
- **P6 is satisfied by the widget, so no state flag.** The node draws only the resting
  row, but the themed `MenuItem` carries the DS's own four Menu Item states, reconciled
  per-variant when the Menu landed. Verified live: hover tint, Tab into the first row →
  DS teal ring + active fill, ↑/↓ moves the cursor, Escape closes and returns focus to the
  bell, a click outside dismisses, a row click closes.
- **`itemPadding={false}` is CARGO here — measure before copying a prop across.** The Menu
  showcase passes it and documents that leaving it on stacks a second inset. Measured on
  this panel it changes nothing: the row renders at exactly 8px with cx's padding class
  still applied, because the map's `default.padding` wins. Dropped rather than carried
  (it also needs an `as any` — cx declares the prop `string`, the widget reads
  `string | boolean`). *A prop that a sibling component needs is not automatically a prop
  this one needs; the rendered box is the arbiter.*
- **The DS `cx-dropdown/padding` 8 is NOT in the global reconciliation** — `maps/dropdown.scss`
  carries only background + radius. Applied scoped to this panel instead: `.cxb-dropdown`
  is the one surface every overlay renders into, several of which already pad their own
  contents, so padding them all from underneath would double up somewhere unrelated.
  Widening it is a job for an audit of those overlays together.

**🛑 Two gaps routed to the UI designer (Marko Sikirica, https://codaxy.slack.com/archives/D1NJF4TS6):**

1. **There is no notification design at all.** The panel is four IDENTICAL rows reading
   "Menu Label" over "Manu Description", each carrying the same Settings gear — the
   generic Menu Item with its factory text left in. Nothing says what a real
   notification's title, body, timestamp, read/unread mark or dismiss control look like;
   there is no empty state and no "mark all read". Reproduced as drawn and invented
   nothing. The rows ship as `DS_PLACEHOLDER_ROWS`, one exported constant, so there is a
   single thing to delete when the real design arrives.
   - **One word departs from the node, on the user's call: "Manu Description" → "Menu
     Description".** The first cut kept the misspelling on the reasoning that correcting
     it would tidy the gap away; the user overruled that — fix it in the app, not in
     Figma. It is also the consistent answer, because the repo already does exactly this
     with the SAME slip: the DS layer is "User Manu" and the code is `user-menu` /
     `UserMenu`, with nothing user-facing carrying the typo. *A DS typo is a DS bug, not a
     spec; copying it faithfully is not fidelity. The gap is kept visible by the four
     identical rows and the flag, not by a misspelled word.*
   - This leaves the app **knowingly disagreeing with the design file**, so it is
     recorded here and routed back rather than left as a silent fix — same handling as the
     "Device Templates" sidebar row (`app/navigation.tsx`). Anyone diffing the panel
     against Figma will find this word and must not "correct" it back.
2. **The node's fixed 298px height is not copied.** It centres four 54px rows in a 298 box,
   leaving ~60px of dead space under the last row. Same shape of oversight as the empty
   42px band on the DS Devices frame that #31 deliberately made impossible to copy, so the
   panel sizes to its rows (238) instead.

Also new: the DS **Settings** glyph (`43:3215`) registered as `icons/settings` — a NEW cx
name, no widget reads it internally. It is the DS's placeholder choice on all four rows,
not a chosen glyph, and is the first thing that changes when gap 1 is answered.

### Telco `Spotlight Modal` (`2452:12843`, master `2452:12653`) — the panel behind the search button

The panel the header's search button opens (#47). Mapped as kind-3
`components/search-overlay/`, composing cx `Window` (headerless) + `TextField` + two
`Button`s. Node found where #46 said it would be — beside the Notifications Dropdown on
the Examples page — so no hunt was needed this time.

- **A `Window` with no title bar is the honest widget for a free-standing overlay.** The
  bell's panel is a `Dropdown` because it hangs off the bell; this one hangs off nothing —
  the design draws it alone, never attached to the button, and calls it a Modal. cx builds
  a Window's title bar only when it has something to put in it, so no title + no header
  content + `closable={false}` renders the bare surface and nothing else. That surface is
  already the DS reconciliation (`theme/maps/window.scss` + `overrides/window.scss`):
  translucent fill, 14px blur, `elevation/50`, `radius/md`. The whole component's own SCSS
  is the box, the search row and the results region. *When a widget's chrome is optional,
  check whether switching it off leaves exactly the DS surface before building a new one.*
- **`center` is a trap on a panel that is not its final size yet.** cx's `center` prop
  measures the overlay once as it arrives and writes the answer in as a fixed position. It
  measured 90px wide and landed the panel ~220px off-centre; it also does not survive a
  window resize. Replaced with `inset: 0; margin: auto; height: max-content` — the browser
  does the arithmetic, at the real size, on every resize. *Verify a JS-positioned overlay
  by measuring it, not by looking at it; ours looked plausibly placed and was not.*
- **A `baseClass` rename is the cheap way to get an UNSTYLED cx field.** The DS search row
  is a bare frame: no fill, no border, no radius, no placeholder. Every text field in this
  app wears the reconciled DS Input look, so the usual route would be painting that on and
  scraping it back off per state (`:hover`, `.cxs-focus`, …) inside this block. Instead the
  field is given its own `baseClass` — cx only generates CSS for the standard name, so a
  renamed field arrives with nothing on it, there is no per-state strip to get wrong, and
  no rule here can leak back into the app's real forms. *Renaming beats stripping when the
  DS wants none of a widget's look.*
- **`dismissOnFocusOut` shuts an overlay on a click INSIDE it, if the click lands on
  something unfocusable.** The bell's panel never hit this because every row in it is
  focusable. Here two-thirds of the panel is a blank region, and clicking it pushed focus
  to the page and closed the panel. Fixed with `tabIndex={-1}` on the region (plus
  `outline: none` — it is not a keyboard stop). *Any overlay that closes on focus-out needs
  every clickable square inch of itself to be able to hold focus.*
- **§6, measured not eyeballed:** the first cut gave the search row transparent 1px borders
  on its three unused sides, on the usual "omission ≠ none, hold the box steady" reasoning.
  Nothing here ever swaps those for a visible border, so all they did was make the bar 36
  tall where the design draws 34 — and the panel 292 where the design draws 290. Width 0 is
  the right no-op when no state can bring the border back. *The anti-jitter transparent
  border is a rule with a reason; when the reason is absent it is just 2px of error.*

🛑 **Four things the design does not say — all routed to Marko Sikirica**
(https://codaxy.slack.com/archives/D1NJF4TS6):

1. **No placement.** The component exists only on the canvas; it is never drawn over a
   screen and no prototype step opens it. Centred here (its own name says "Modal"), with
   **no dimming layer**, because the design draws none.
2. **Two widths, and one off-grid gap.** The reusable master is 375, the drawn copy 535 —
   both raw numbers, no variable. The drawn copy wins. The gap between the search bar and
   the results region is a raw 10, which is not a step on the DS's own spacing scale
   (…4, 8, 12…); snapped to 8, the panel's own inset, so the panel is 288 tall where the
   node draws 290. The 2px is reported rather than preserved.
3. **No results and no empty state.** The lower two-thirds is a blank 230-tall region with
   a hairline over it. Reproduced exactly that way and opened as a slot; nothing invented,
   which is also what #47 asks for.
4. **P6 — the search row has ONE state drawn, empty and at rest.** No hover and no focus,
   and no label or placeholder text either. Covered: the DS Input's own `strong/background`
   hover fill without its shadow (the row has no box to lift), an `aria-label` so the field
   has a name that is read out without inventing visible words, and — see below — the caret
   rather than a ring for focus. The `Clear` and ✕ buttons need no flag — DS Buttons on the
   reconciled "Subtle" styling, states from the themed widget.

**🛑 P6 precedent — the focus ring is not the only way to satisfy the focus rule.** The
theme ring (`--cx-theme-focus-box-shadow`) was applied to the search row first, per the
standing "supply the a11y default" answer, and the user rejected it on sight: a hard 2px
rectangle around a strip that has no box of its own, square-cornered inside a 16px-rounded
panel, dead-ending into the divider before the ✕. It read as a stray outline, not as focus.
Dropped, with nothing put in its place. What the rule requires is that a keyboard user can
always see where they are, and in this panel they can: the field is the only thing focused
on open and shows a blinking caret, and Tab from it lands on `Clear` and the ✕, which carry
the DS button ring. *Check whether focus is already visible before reaching for the ring —
on a control that is bare by design, the ring can be the thing that looks broken. The DS
gap is still reported either way; this changes how it is covered, not whether.*

Also carried as drawn: **`Clear` is always visible**, including over an empty field where
it does nothing. Hiding it when there is nothing to clear is the more usual behaviour and
is not what the node shows.
