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
> and `GLOSSARY.md`.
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
[`cxjs/structure.md`](cxjs/structure.md) — "Keep `model.ts` focused on types" and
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
   light/dark mode (icons-inherit-currentColor, GLOSSARY.md Q10) — never bake a hex. Keep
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
  declare nor wire them. (PrivateStore pattern: [`cxjs/bindings.md`](cxjs/bindings.md).)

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

### Values drawn in a frame are sample data, not starting data (HARD RULE)

A Figma frame is a picture of **one moment**, filled with example content. The same goes
for what the frame shows as open: it is open because that is the moment being drawn.

- **Labels, titles, headings and button text are real.** Copy them word for word.
- **Field values, table rows, names, dates and counts are sample data.** They show what
  the screen looks like when filled. They never go into a controller, a `model.ts` or a
  component as starting or default data. The real values come from the API, or from
  whatever opens the screen (the row whose Edit button was clicked).
- **A modal or dropdown drawn open starts closed in code.** Whatever opens it fills it
  with the real record. Do not `init` its visible flag to `false` either — leave it unset
  ([`cxjs/bindings.md` §5](cxjs/bindings.md#5-starting-state-lives-in-a-controllers-oninit-and-never-seeds-a-falsy-value)).
- **No API yet:** read from the shared stand-in data in `src/app/data/` if the record
  already lives there; otherwise show an empty state or an empty list with a `// TODO`
  saying where the data will come from.

**The one place design values may live is `src/app/data/`.** This sandbox has no backend,
so that folder stands in for it: one hand-written list per kind of record (today
`devices.ts`), which every screen reads, and which a real API replaces in one place later.
Copying a frame's rows into it is allowed — the app-shell spec asks for exactly that ("Screens
use mock data copied from the design"). Copying them anywhere else is not.

```ts
// ❌ the frame's values as the modal's starting state, and the modal open on page load
onInit() {
    this.store.set($devices.edit, {
        open: true,
        title: "juniper mx480",
        draft: { location: "London", managementIp: "10.20.30.40" },
    });
}

// ✅ closed until the Edit button opens it, filled from the clicked row
openEdit(_e: unknown, instance: Instance) {
    const record: Device = instance.store.get("$record");
    if (!record) return;
    this.store.set($devices.edit, {
        open: true,
        name: record.name,
        title: record.name,
        draft: { location: record.location, managementIp: record.managementIp },
    });
}
```

Why: values typed into a controller look like the app working, so nobody notices the
screen never reads real data — and a modal open on page load is a bug the frame drew on
purpose. Keeping every sample value in `src/app/data/` means there is exactly one file to
delete when the API lands. (Component frames have the same issue with filler icons and
dummy text — see "Placeholder content" in `GLOSSARY.md`.)

---

## 8. Findings log (per component, as mapped) — moved out

The per-component findings log now lives in
[`figma-component-findings.md`](figma-component-findings.md): what each DS node actually
said when it was drilled and what was decided about it, for every component mapped so far
(`Button`, `Accordion`, `Tabbar`, `App Layout` and 31 more — that file opens with the full
list). Those entries are **records of applying §1–§7, not rules to copy.**

Open it when you are about to work on a component that already has an entry — the decision
is already made there, and re-deciding it is a regression. Append a dated-ish entry per
component (Symptom → Cause → Resolution) *there*, not here.
