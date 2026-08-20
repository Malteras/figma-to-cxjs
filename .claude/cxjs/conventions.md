# CxJS & Component Conventions

> Re-validated rule-by-rule against **CxJS v26.4.0** (the version pinned in
> `package.json`) using `tsc` and the running Vite app as ground truth — see
> issue #4. The framework-API claims, import paths, and JSX-prop examples here
> were each checked against the installed type definitions; where v26 diverged
> from the original (older-version) rules, the rule was rewritten or removed.

This project uses CxJS, **NOT React**. Follow these rules.

> **No `<cx>` wrapper.** This project is TS-first (`jsxImportSource: "cx"`, no
> `transform-cx-jsx` plugin), so CxJS processes JSX directly — the legacy `<cx>…</cx>`
> wrapper is **not** required and should be omitted in new code. Write
> `createFunctionalComponent(() => <div>…</div>)`, not `(() => <cx><div>…</div></cx>)`.
> The wrapper still compiles for backward compatibility, but don't add it.

> **Grouping siblings without a DOM element → `PureContainer`.** When a chunk of JSX
> has two or more top-level elements and must NOT introduce a wrapper `<div>` (e.g. the
> children are flex items whose growth a wrapper would swallow), use
> `<PureContainer>` from `cx/ui` — the CxJS primitive that holds children and renders
> no element of its own. It is what `createFunctionalComponent` uses internally, via
> `UseParentLayout`.
>
> **Never a bare JS array** (`const rows = [<div/>, <div/>]`) — that leans on the
> runtime happening to flatten children, states nothing about intent, and is not how
> CxJS is written.
>
> **Never a `<>…</>` fragment** — `cx/jsx-dev-runtime` re-exports only
> `jsxDEV`/`jsxsDEV`, never `Fragment`, so a fragment resolves in a production build but
> takes the whole module graph down under Vite's dev server. `Fragment` exists **only**
> on `cx/jsx-runtime`.
>
> If the group also takes props and is reused, promote it to a
> `createFunctionalComponent` instead.

## Figma Layout → CxJS: Implementation Workflow

> This is the **entry-point workflow** for the generator: a Figma **layout frame**
> (built only from Telco DS component instances) comes in, convention-compliant
> CxJS comes out. The rules below decide *what each Figma node becomes*; the rest
> of this doc governs *how to write* the resulting CxJS. The full rationale is in
> [`docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md`](../../docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md)
> and `CONTEXT.md`.
>
> **The DS Figma file is sealed.** Tokens + the mapping table below are the
> authoritative substitute for it; only **layout frames** are read at
> implementation time, never the DS file.

### Widget-first decomposition

Map every DS element to a **real CxJS widget wherever one exists**; hand-author
custom markup **only** for layout and for DS elements with no widget equivalent.
The global `cx-theme-variables` theme (bridged from the DS in `src/index.tsx`)
already makes widgets match the DS — a vanilla widget instance needs **no**
styling. Minimal hand-styling is the goal.

### Identification is by mapping table, NOT by node name

DS component instances are named in **design terms** (`Button`, `Table`, `Tag`,
`Select Field`, `App Layout`), **not** `cx/*`. CxJS alignment lives at the *token*
level (`cx-button/*`, `cx-input/*`), not the component name. **Never** infer the
target widget from the node name alone — *design names lie* (`Table` is a CxJS
`Grid`, not a thing to hand-build). Always resolve through the mapping table.

### The three mapping kinds

1. **leaf → widget (1:1)** — the node maps to one CxJS widget; variants become
   `mod`/props (see below). `Button`→`Button`, `Link`→`Link`.
2. **subtree → one widget + config** — a whole DS subtree collapses into a single
   widget. `Table` + `Table Row` + `Table Cell` + `Table Header Cell` → one
   `Grid` (columns array + records binding). **The inner Row/Cell instances are
   structural scaffolding — do NOT generate components for them.**
3. **no widget → project catalog component** — `Tag`, `Breadcrumbs`, etc. become
   reusable `createFunctionalComponent`s (see Catalog protocol).

### Seed mapping table

Authoritative DS-component → CxJS target. **Seeded** below; **grown** by
report-and-classify (see Unknowns). Confirmed entries:

| DS component(s) | CxJS target | Kind |
| --- | --- | --- |
| `Button` | `Button` | leaf |
| `Link` | `Link` | leaf |
| `Pagination` | `Pagination` | leaf |
| `Select Field` | `LookupField` (chosen over `Select` — native `<select>` can't style the DS overlay/tags; see §8) | leaf |
| `Table` (+ `Row` / `Cell` / `Header Cell`) | `Grid` (columns + records) | subtree |
| `Menu Item` | `Menu` / `MenuItem` | subtree *(confirmed 2026-07-23 — see mapping §8)* |
| `Nav Item` / `Nav Group` / `Nav Title` / `Nav Separator` (DS "Aside Nav" `41:1231`) | **catalog component** `nav` — built ON cx **`Link`** (`href`/`url`/`match` ⇒ the DS Active = current route) (built) | kind-3 |
| List rows | `List` | subtree |
| `Section` | `Section` | leaf |
| `Window`, `Toast`, `Tooltip`, `Dropdown` | `Window` / `Toast` / `Tooltip` / `Dropdown` | leaf |
| `TextField`, `NumberField`, `TextArea`, `Checkbox`, `Radio`, `Switch`, `Calendar`, `DateTimePicker`, `MonthPicker`, `ColorField`, `Wheel`, `Label` | matching `cx/widgets` form widget | leaf |
| `Tag`, `Breadcrumbs`, `Spotlight` (`2452:12711`), `Notifications` (`2445:11604`), `User Manu` (`662:4601`, DS spelling) | **catalog component** — the last three are the App Layout header/footer slot fillers, not yet built (issue #18) | kind-3 |
| `Floating Button` (DS split button, node `818:1865`) | **catalog component** `split-button` (built) | kind-3 |
| `Accordion` + `Accordion Item` (DS nodes `1244:2676` / `683:1642`) | **catalog component** `accordion` (built) | kind-3 |
| `Tabbar` (+ `Tab` / `Secondary Tab`, DS node `15:30`) | **catalog container** `tabbar` wrapping cx **`Tab`** widgets (built) | kind-3 container + leaf |
| `Alert` (DS frame `275:69`, `Mod = Danger \| Warning \| Positive`) | **catalog component** `alert` — a functional component that **extends the cx `Toast` overlay** (`styled={false}`), rendering the DS banner as a top-center toast (built) | kind-3 + leaf overlay |
| `App Layout` (+ `Aside` / `Main` / `Main Header`, DS node `662:2918`, `Navigation State = Expanded \| Collapsed \| In Dropdown`) | **catalog component** `app-layout` — one shell with five open slots (`logo` / `nav` / `asideFooter` / `header` / `children`) and two state bindings (`collapsed` / `panelOpen`); all three variants built, `In Dropdown` on a cx `Dropdown` (issue #23) | kind-3 |
| Generic containers (rows, columns, spacers with no DS component behind them) | custom markup (`FlexBox` / `<div>`) | layout |

> The form-widget row is the DS **Components** collection (the 18 `cx-*` widgets
> from issue #15) — they are already DS-themed globally; just pick the widget.

### Variants → `mod` / props (never CSS overrides)

A frame instance carries a Figma **variant** (Type / Size / State). Map it to the
widget's CxJS **`mod`/prop**, never to `className` overrides on widget internals.

Verified against the DS Button node (`24:19` → `28:5`). The DS property is
`Mod` (values below) × `State` (Idle / Hover / Active / Disabled):

| Figma variant (Button) | CxJS |
| --- | --- |
| `Mod = Neutral` | default (no `mod`) |
| `Mod = Primary` | `mod="primary"` |
| `Mod = Subtle` | `mod="subtle"` (= cx `hollow`, reconciled — both names work) |
| `Mod = Danger` | `mod="danger"` |
| `Mod = Link Button` | `mod="link"` (app-added mod) |
| `State = Disabled` | `disabled` |

> There is **no `Hollow` and no `Outline`** Button mod in the DS — an earlier
> version of this table listed them and it was wrong. This row set comes from the
> node (see the [Drill Through the DS](../../CLAUDE.md) rule). `Subtle` maps onto the
> CxJS stock `hollow` mod (same concept), exposed under both names; `link` is
> app-added; `primary`/`danger` are reconciled to the exact DS hover/active/text
> tokens. All live in `src/theme/maps/button.scss`. Whenever a DS mod overlaps an
> existing CxJS mod like this, **ask the user first** — see
> [figma-to-cxjs-mapping.md § Mod collisions](../figma-to-cxjs-mapping.md).

Each widget's variant→`mod` translation is added to this section as it's used.

**A DS variant with no stock CxJS `mod` is added as a real mod, not reported and
not faked per-instance.** When a confirmed DS variant (e.g. Button `Mod =
Subtle`) has no built-in CxJS mod, add it via the widget **SCSS map-merge** —
`cx-deep-map-merge` into `$cx-button-mods` in `src/theme/maps/<widget>.scss`,
styled with DS **semantic** tokens. cx compiles it to a `.cxb-<widget>.cxm-<name>`
rule, so call sites use a clean `mod="<name>"` exactly like the stock mods. See
[css-conventions.md → CxJS Widget Theming](../css-conventions.md) for the chain and
the worked Button `outline` example. (`outline` is implemented this way.) Never
express a variant with `className` overrides on widget internals.

What still gets **reported** (next section) is an **off-variant instance tweak** —
a one-off property change on a single frame instance, not part of the component's
DS variant set.

### Slight alterations are reported, not reproduced

Layout frames keep DS variables **bound**, so `get_variable_defs` returns DS token
names. A property arriving as a **raw value with no binding** is the signal of a
deliberate instance-level alteration. **Do not** snap it to the nearest token and
**do not** emulate it with overrides — **stop and report it** to the user.

### Catalog protocol (kind-3 components)

- Catalog lives in `components/<name>/` (kebab-case, per Component Folder Structure).
- **Grown lazily:** the first frame needing a `Tag` authors `components/tag/`;
  later frames import it.
- **Catalog-first check (mandatory):** before authoring any kind-3 element, check
  whether `components/<name>/` already exists and **reuse** it.
- **No-rebuild guard (load-bearing):** author a catalog entry **only after**
  confirming no CxJS widget covers it — *including under another name*. If unsure,
  it's an Unknown → report.
- **API mirrors the DS variant set:** props derive from the DS component's Figma
  variants (`Tag` → `status: active | in-design | rejected | …`), not ad hoc per frame.
- Styled with DS tokens per `.claude/css-conventions.md`; sourced from the **frame**
  (carries bindings), so no DS-file access is needed.

### Unknowns → stop and report (never guess)

A DS component **not in the mapping table** must **not** be classified on the fly
(guessing risks rebuilding an existing widget). **Stop, propose a classification
with reasoning** (e.g. "`Breadcrumbs` — no CxJS widget; recommend catalog
component"), and add the table entry on user confirmation. Classify from the
**frame instance** (structure + bindings) — never reopen the sealed DS file.

### Acceptance bar

- **Hard gate (must pass):** `vite build` green + convention audit (no raw px/hex,
  flex+`space/*` layout, widgets use `mod`s not overrides) + every frame binding
  resolved-to-token or reported. Passing this = matching the DS **by construction**.
- **Advisory:** run the app, compare the rendered route side-by-side with the
  Figma `get_screenshot` of the same frame by eye.
- **Rejected:** pixel-diffing — chasing pixel-equality pushes toward off-grid hacks
  that defeat the token discipline.

---

## Component and Page Folder Structure → `structure.md`

Where a new file goes and what it is called — the shape of a component folder
(`index.tsx` / `index.scss` / `model.ts`), what `model.ts` is allowed to contain, the shape
of a page folder, the store branch behind a page, and the square-bracket folder name for a
changing part of the address — all moved to [`structure.md`](structure.md).

---

## CxJS Framework Rules

### Imports, the app shell and routing → `api.md`

The import map, the 18 names exported by **both** `cx/ui` and `cx/widgets`,
`ContentPlaceholder` instead of props threaded through a shell, and real addresses with
`Route` + `History` all moved to [`api.md`](api.md).

### Markup, conditional rendering and component props → `jsx.md`

Conditional rendering with `visible` (never `{cond && <JSX/>}`), `visible` and `mod` on raw
HTML elements, and building reusable components with `createFunctionalComponent` — including
which props a functional component inherits — moved to [`jsx.md`](jsx.md).

### Store access, accessors and data flow → `bindings.md`

The `$m` accessor proxy, accessor chains vs string paths, expression helpers, starting
state in `onInit`, and the two ways a component gets data from its parent
(`Restate`/`PrivateStore`, `DataProxy`) all moved to [`bindings.md`](bindings.md).

### Widget config shapes → `api.md`

`LookupField`'s split `onQuery` / `onQueryPage` callbacks and the typed widget configs
(`type` / `$type`) moved to [`api.md`](api.md).

### Typed prop forms, and the forbidden bindings → `bindings.md`

The `-expr`/`-tpl`/`-bind` suffixes, `tpl()`/`format()`, aliasing accessor chains into
short variables, raw string bindings for cross-component state, and `window.store` all
moved to [`bindings.md`](bindings.md).

### Event handlers and controller calls → `controllers.md`

`instance.getControllerByType(Ctrl).method()` in event handlers, destructuring `store` in an
inline handler, `show` vs `open` naming for the methods that open a window, and the guard
after `await show...Window()` all moved to [`controllers.md`](controllers.md).

### Presentation components and the parent model → `bindings.md`

Moved to [`bindings.md`](bindings.md) — section "Handing data from a parent to a child
component", where it is stated once for all three mechanisms.

---

## JSX & Component Patterns → `jsx.md`

Wrapper elements and the mechanical test for them, the raw-`<button>` ban, `disabled` on
non-interactive elements, `class` together with `className`, bundled cx icons, invisible
components skipping subscriptions, omitting a prop whose value is already its default,
boolean prop shorthand, and boolean coercion for `visible` all moved to
[`jsx.md`](jsx.md).

---

## Controller Conventions → `controllers.md`

Async work in `onInit` as a dedicated method rather than a `.then()` chain, and no `private`
on controller methods, moved to [`controllers.md`](controllers.md).

---

## TypeScript, Code Quality and Non-Patterns → `typescript.md`

`const` vs `let`, camelCase naming, loose equality, ES6 shorthand properties, import
conventions, no `import type`, what to do when a file is renamed or removed, utility
extraction, JSDoc, and the forbidden inline dynamic import for types all moved to
[`typescript.md`](typescript.md).
