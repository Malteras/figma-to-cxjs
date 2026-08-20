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

## Component Folder Structure

When a component has its own SCSS file or needs separate type definitions, create a **folder** for it using kebab-case naming:

```
components/
├── editable-role-section/    # Folder named in kebab-case
│   ├── index.tsx             # Component file (always index.tsx)
│   ├── index.scss            # Styles file (always index.scss)
│   └── model.ts              # Types, interfaces, models
├── status-label-value-pair/
│   ├── index.tsx
│   ├── index.scss
│   └── model.ts
└── SimpleComponent.tsx       # No folder needed if no SCSS/types
```

**Rules:**

- Folder names use **kebab-case**: `editable-role-section`, NOT `EditableRoleSection`
- Component file is always `index.tsx`
- Styles file is always `index.scss`
- Types/interfaces file is always `model.ts`
- Import uses folder path: `import { EditableRoleSection } from './components/editable-role-section'`
- Components without dedicated SCSS or types can remain as single files: `SimpleComponent.tsx`

```tsx
// ❌ WRONG - separate files with PascalCase names
components/
├── EditableRoleSection.tsx
├── EditableRoleSection.scss
└── EditableRoleSectionProps.ts

// ✅ CORRECT - folder with index files
components/
└── editable-role-section/
    ├── index.tsx
    ├── index.scss
    └── model.ts
```

### Model File for Types and Interfaces

When a component has its own folder, add a `model.ts` file for interfaces, types, and models:

```
components/
└── editable-role-section/
    ├── index.tsx             # Component implementation
    ├── index.scss            # Styles (if needed)
    └── model.ts              # Types, interfaces, and models
```

**model.ts example:**

```tsx
import { AccessorChain, BooleanProp } from "cx/src/core";
import { Instance } from "cx/ui";

/**
 * Props for the EditableRoleSection component.
 * Displays a role assignment with an editable value pair.
 */
export interface EditableRoleSectionProps {
    /** The role type being displayed/edited */
    role: string;
    /** Accessor chain to the items array from the store */
    items?: AccessorChain<Item[]>;
    /** Label text shown for the field */
    label: string;
    /** Edit handler - can be a controller method name or callback */
    onEdit?: string | ((e: MouseEvent, instance: Instance) => void);
    /** Whether the field is editable (default: true) */
    editable?: boolean | AccessorChain<boolean>;
    /** Whether the edit button is disabled */
    disabled?: BooleanProp;
}
```

**Rules:**

- **ALWAYS** create `model.ts` when a component folder exists
- Export all interfaces with JSDoc documentation
- Import types in `index.tsx` from `./model`
- Keep `model.ts` focused on types — the only runtime code allowed is `export const $m = createModel<Model>()` (see below)

---

## Page Folder Structure

A **page** is a screen of the product app — one entry in the address table
(`src/app/routes.tsx`). Pages live in `src/app/pages/` and follow the component folder
rules above, plus four of their own.

```
src/app/pages/
├── executions/                 # ~/executions — a screen with no state yet
│   └── index.tsx
└── devices/                    # ~/devices
    ├── index.tsx               # the screen's markup
    ├── controller.ts           # its computables and triggers
    ├── model.ts                # its types + its own store branch
    └── [deviceId]/             # ~/devices/:deviceId
        ├── index.tsx
        ├── controller.ts
        └── model.ts
```

### 1. Every page is a folder, and the controller goes in its own file

A page is **always** a folder with an `index.tsx`, even a stub with no state — so every
direct child of `pages/` is a screen and the tree reads as a map of the addresses with no
exceptions to remember.

Once a page has logic it splits three ways: `index.tsx` for the markup, `controller.ts`
for the class and any plain function it derives values with, `model.ts` for the types and
the store branch. Until then the folder holds `index.tsx` alone — **do not create empty
controller and model files** to fill out the shape. The one exception is deliberate: when
the next ticket is about to fill them and you want the landing spot mounted already
(`pages/devices/` does this for #33).

Constants that both the markup and the controller need — the value each tab writes, a
default — go in `controller.ts`, not `model.ts`. A model file holds types and the one
accessor and nothing else, and the controller is usually what writes the default anyway.
`controller.ts` must never import `index.tsx`, or the two form a cycle.

**Nothing else lives in `pages/`.** A block several screens share is not a page — it goes
in `src/components/` like any other reusable piece, even when no Figma node draws it
(`components/note/`, `components/placeholder/`).

### 2. A page's store branch is its own, and it is not `$page`

`$page` belongs to the component catalog (`src/showcase/model.ts`) and `$app` belongs to
the frame (the sidebar, the bell, the search panel). Both surfaces share one store, so a
page takes a branch named after itself — `$device`, `$devices` — declared in its own
`model.ts`. Two models writing one branch is how keys start colliding.

**A child page does not nest its branch inside the parent's.** Nested folders say the
addresses are related; nested branches would say the state is, and it usually isn't.

### 3. Folders mirror the address — but only where the parent is itself a screen

Nest a page inside another page's folder when its address sits inside that page's
address AND that parent address is a real screen. `~/devices` is a screen, so
`~/devices/:deviceId` becomes a folder inside `pages/devices/`.

**Do not nest under an address that has no screen.** `~/resource-modeling` is a sidebar
group, not a screen — there is nothing at that address — so `device-templates/` and
`vpn-ids/` sit at the top level, named after themselves, rather than inside a
`resource-modeling/` folder with no `index.tsx` in it. A folder that is not a screen
breaks the one thing this layout is for: every folder under `pages/` is a screen, so the
tree can be read as the address map.

### 4. A dynamic segment is a folder in square brackets, named after the route param

`~/devices/:deviceId` → `pages/devices/[deviceId]/`. The brackets exist because every
other folder in the tree is a literal piece of the URL and a variable one is not: a
folder called `device` cannot tell you whether the address is `/devices/device` or
`/devices/<anything>`, and `[deviceId]` can.

**Name it after the parameter, never `[id]`.** The folder name is then the same word the
code reads (`$route.deviceId`), in two places, visible side by side — so renaming the
param in `routes.tsx` leaves a stale folder name as the reminder that something else
needs updating.

This is the Next.js / SvelteKit / Nuxt / Astro convention. Two things about borrowing it:

- **`routes.tsx` is still the only router.** There is no file-based routing here and
  there will not be — #31 chose a hand-written address table so the mapping stays
  verifiable by reading it. The folder tree is a **map of the addresses**, and nothing
  parses it. Adding a page is still a folder and a line in the table.
- **Square brackets are glob syntax.** `ls src/app/pages/devices/[deviceId]` finds
  nothing in a shell — the brackets read as a character class. Quote the path in every
  shell command. Vite and TypeScript resolve it fine.

---

## CxJS Framework Rules

### Import Map — which subpackage exports what

CxJS v26 splits its API across subpackages. Importing a symbol from the wrong
subpackage is the single most common mistake, and for **widgets** it is not
caught by the type checker — it compiles, then throws at runtime:

> `Widget's render method should be overridden. This error usually happens with
> incorrect imports, i.e. import { TextField } from "cx/data".`

| Import from        | What lives there                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `cx/data`          | `createModel` (alias: `createAccessorModelProxy`), `Store`                                         |
| `cx/ui`            | `Controller`, `createFunctionalComponent`, `PureContainer`, `Repeater`, `Rescope`, `Restate`, **`DataProxy`**, `History`, `expr`, `computable`, `bind`, `tpl`, `format`, expression helpers (`truthy`, `isEmpty`, `equal`, `greaterThan`, … — see [`bindings.md`](bindings.md)), `Instance` |
| `cx/widgets`       | every widget — `Button`, `TextField`, `NumberField`, `LookupField`, `Grid`, `List`, `Tab`, `Icon`, `Window`, `Toast`, `MenuItem`, `LinkButton`, `HtmlElement`, `Route`, `ContentPlaceholder`, … **plus the 18 shared names below** |
| `cx/src/core`      | Type-only: `AccessorChain`, `BooleanProp`, `StringProp`, `NumberProp`, `ClassProp`                 |

**Gotchas verified against v26:**

- **`DataProxy` is exported from `cx/ui`** (and re-exported from `cx/widgets` — either
  import is fine, see the shared-names rule below), **not** from `cx/data`.
  `import { DataProxy } from "cx/data"` fails to compile. Only `createModel` and
  `Store` come from `cx/data`.
- **The `<Div>` and `<Span>` widget shortcuts were removed.** `import { Div }`
  / `import { Span }` from `cx/widgets` no longer compile. Use the lowercase raw
  tags (`<div>`, `<span>`) — CxJS processes them as part of its JSX — or the
  `HtmlElement` class from `cx/widgets` directly. (Note: `Text` is still exported.)

### 18 names come from BOTH `cx/ui` and `cx/widgets` — take the one the file already imports

These eighteen can be imported from either package, and **it is the same object
either way** — `cx/widgets` does `import { Repeater } from "../ui/Repeater"` at the top
of its index and passes the binding straight through (`build/widgets/index.js:1-17`).
One module, one class, no second copy, no behavioural difference:

`Widget` · `StaticText` · `Text` · `PureContainer` · `Content` ·
`ContentPlaceholder` · `ContentPlaceholderScope` · `ContentResolver` · `Rescope` ·
`Repeater` · `IsolatedScope` · `DetachedScope` · `Restate` · `PrivateStore` ·
`DataProxy` · `LabelsTopLayout` · `LabelsTopLayoutCell` · `LabelsLeftLayout`

That is the complete list. Nothing else in `cx/widgets` comes from `cx/ui`, so there is
no judgment call to make per symbol — if it is not on this list, the table above is the
only answer.

**The rule: a shared name rides along with the package the file already needs. Never
add a second import line to move one across.**

```tsx
// ✅ the file already needs cx/widgets for Tab — Repeater joins it
import { Repeater, Tab } from "cx/widgets";

// ✅ the file already needs cx/ui for createFunctionalComponent — Repeater joins it
import { createFunctionalComponent, Repeater } from "cx/ui";

// ❌ two lines where one would do — the name was relocated for its own sake
import { createFunctionalComponent } from "cx/ui";
import { Repeater } from "cx/ui";
import { Tab } from "cx/widgets";
```

This is what the repo already does, in both directions: `Icon, PrivateStore` and
`Button, PrivateStore` and `TextField, LabelsTopLayout, PrivateStore` from `cx/widgets`
(27 files), `createFunctionalComponent, PureContainer` and
`computable, createFunctionalComponent, Repeater` from `cx/ui` (12 files).

**The "import from source, never a re-export" rule does NOT apply to `cx` entry
points.** That rule ([Import Conventions](#import-conventions)) is about files in
`src/` — don't import our own `Foo` through a barrel file when `foo/index.tsx` defines
it — and it does not transfer to a published package whose entry points are barrels by
design. Applied literally to `cx` it gives absurd answers: `cx/ui` also re-exports
`computable`, `createModel`, `createAccessorModelProxy` and `AccessorChain` from
`cx/data`, so source-chasing would force `computable` out of `cx/ui` in every file that
uses it, for no gain.

_Added 2026-08-20. Before this, the table simply omitted `Repeater` and ended the
`cx/widgets` row with an open "…", so the honest reading of the doc was "anything
widget-shaped lives in cx/widgets" — and the repo had drifted into doing it both ways
with no rule to appeal to. See `docs/agents/spec-following-failures.md`._

### App Frames: `ContentPlaceholder`, not props threaded through a shell

A layout that wraps many pages — an application frame with a sidebar and a top bar
— must **not** take the page's pieces as props and thread them down. It leaves
**labelled blank spots** (the specs call them **sockets**) using `ContentPlaceholder`
(from `cx/widgets`, `name` defaults to `"body"`), and each page says which spot a piece
of it belongs in by writing the same label — `putInto="<name>"` / `contentFor="<name>"`.

**Keep the labels in one file.** The prop is a plain string and CxJS cannot check that
the two ends agree: misspell it, or forget it, and the piece silently renders nowhere.
Both ends import the label instead of typing it — in the product app that file is
`src/app/content-names.ts`, exporting the `contentName` constant.

```tsx
// the frame — owns the sidebar and the top bar, and nothing else
<div class="applayout_main">
    <div class="applayout_header">…breadcrumb, bell, search…</div>
    <ContentPlaceholder name="page" />
</div>

// a page — decides for itself what, if anything, sits under the header
<div putInto="page">…</div>
```

Why this and not props:

- **A socket nobody fills renders nothing.** No reserved gap, no `visible` flag
  per slot, no "is this page the kind that has a heading" conditional in the frame.
- **The frame stops needing to know the pages.** Adding a page never edits the
  frame. A slot prop list, by contrast, grows with every page that wants one more
  thing in the header.
- The repo already uses the same mechanism inside `Section`
  (`<div putInto="header">`), so it is house style, not a new idea.

Reserve real props for what the frame genuinely owns and controls — e.g. whether
the sidebar is collapsed.

### Routing: real addresses, `Route` + `History`

CxJS routes on **real URL paths**, via `Route` (`cx/widgets`) matching patterns like
`~/devices/:deviceId`, driven by `History.connect(store, "url")` (`cx/ui`), which is
built on the browser's `pushState`. `Link` resolves local URLs against `Url.setBase`.

- **`History`'s `hashBinding` is NOT a hash router.** It binds the `#anchor`
  fragment, alongside the path binding. Routing on a hash means hand-writing the
  hash-to-store wiring and giving up what `Link` and `History` do for free — don't,
  unless a deployment constraint forces it, and say so in the code if it does.
- An `href` that merely mirrors store state (`#/input` in the component catalog) is
  **not** routing. Don't cite it as precedent for one.
- Real paths need the host to serve the app for unknown paths. Vite's dev server
  already does; anything else is a deployment note worth writing in the ticket.

### Conditional Rendering

- **NEVER** use the `{condition && <Component />}` pattern to show/hide UI
- **ALWAYS** use the `visible` prop instead: `<Component visible={condition} />`

`{condition && <JSX/>}` does **not** give reactive conditional rendering in CxJS.
The JSX tree is built **once**, so `condition` is evaluated a single time at
construction and never re-runs when the store changes. Worse, accessor chains are
proxy **objects** (always truthy — see the `!!` gotcha), so `{$page.isOpen && <JSX/>}`
renders unconditionally. The `visible` prop is the reactive mechanism: CxJS
re-evaluates it and only mounts/explores the subtree while it is truthy (invisible
subtrees are skipped via `scheduleExploreIfVisible`).

> Note: in v26 a falsy child (`false`/`null` produced by `&&`) is silently
> dropped rather than throwing — the older "VDOM is not defined" crash no longer
> occurs — but the pattern is still wrong because it is non-reactive.

```tsx
// ❌ WRONG - evaluated once at build time, not reactive; accessor chains are always truthy
{isVisible && <div>Content</div>}
{items.length > 0 && <List items={items} />}

// ✅ CORRECT - CxJS way (reactive)
<div visible={isVisible}>Content</div>
<List items={items} visible={isNonEmpty($page.items)} />
<PureContainer visible={$page.showConfig}>
    <ChildComponent />
</PureContainer>
```

### `visible` on Raw HTML Elements

In CxJS, raw HTML elements (`<div>`, `<span>`, etc.) **do support** the `visible` prop — CxJS processes all elements in its JSX, including raw HTML tags. Using `<div visible={condition}>` is valid and works the same as on CxJS components.

```tsx
// ✅ CORRECT - raw div with visible works in CxJS
<div className="flex items-baseline" visible={someCondition}>
    <span>Content</span>
</div>
```

Do **not** flag `visible` on raw HTML elements as unsupported. (The old `<Div>`
widget shortcut no longer exists in v26 — the raw `<div>` tag is the correct form.)

### `mod` on Raw HTML Elements

The `mod` prop is valid on **all** elements in CxJS JSX — raw HTML tags (`<div>`, `<span>`, etc.) as well as CxJS widgets. CxJS processes `mod` uniformly across all element types, mapping it to `cxm-<value>` class names.

```tsx
// ✅ CORRECT - mod on a raw div is valid CxJS
<div className="cxb-label" mod={mod} text={label} />
```

Do **not** flag `mod` on raw HTML elements as invalid or leaking to the DOM.

### Creating Reusable Components with Props

When creating components that need to accept props, use `createFunctionalComponent` instead of exporting a raw element config. This allows the component to be used with standard JSX prop syntax.

**Note (verified against v26):** A functional component automatically inherits the
`PureContainer` control props — `visible`, `if`, `controller`, `layout`, etc. —
so you can write `<MyComponent visible={...} />` without declaring `visible` in
the component's props.

**`className` and `class` are NOT inherited automatically.** Unlike `visible`,
passing `className`/`class` to a functional component is a **type error** unless
the component declares the prop in its own props interface. If a component needs to
forward a class from its parent, declare `className?: ClassProp` (from `cx/src/core`)
in its props and apply it explicitly to an inner element (see the DataProxy
section).

```tsx
// ❌ WRONG - a raw element config cannot accept props
export const MyComponent = (
    <PureContainer controller={Controller}>
        <Card ... />
    </PureContainer>
);

// Usage requires wrapping in PureContainer
<PureContainer visible={expr($page.isVisible, (v) => v)}>
    {MyComponent}
</PureContainer>

// ✅ CORRECT - createFunctionalComponent inherits CxJS props automatically
export const MyComponent = createFunctionalComponent(() => (
    <PureContainer controller={Controller}>
        <Card ... />
    </PureContainer>
));

// Clean usage - visible is inherited automatically
<MyComponent visible={expr($page.isVisible, (v) => v)} />
```

**Rules:**

- Use `createFunctionalComponent` for components that need to be used with JSX props
- Control props like `visible`/`if`/`controller`/`layout` are inherited automatically — no need to define them
- `className`/`class` are **not** inherited — declare `className?: ClassProp` in the props if the component must accept one, then apply it to an inner element
- Only define custom props in `model.ts` when the component needs additional non-CxJS props

### Store access, accessors and data flow → `bindings.md`

The `$m` accessor proxy, accessor chains vs string paths, expression helpers, starting
state in `onInit`, and the two ways a component gets data from its parent
(`Restate`/`PrivateStore`, `DataProxy`) all moved to [`bindings.md`](bindings.md).

### `LookupField`: `onQuery` vs `onQueryPage` (v26)

v26 split `LookupField` into two modes with **separate, non-union query callbacks**.
The old single `onQuery` whose first arg was a `string | { query, page, pageSize }`
union — and the "load-bearing `any`" workaround it required — **no longer exists**.

**Standard mode** (`infinite` is false/absent): the query arg is a plain `string`.

```tsx
onQuery?: string | ((query: string, instance: Instance) => T[] | Promise<T[]>)
```

```tsx
// ✅ CORRECT — query is a string; no `any`, no destructure
onQuery={async (query: string) => fetchOptions(query)}
```

**Infinite mode** (`infinite={true}`): use `onQueryPage`, whose arg is a typed
`LookupFieldPagedQueryParams` — `{ query: string; page: number; pageSize: number }`.

```tsx
onQueryPage: string | ((params: LookupFieldPagedQueryParams, instance: Instance) => T[] | Promise<T[]>)
```

```tsx
// ✅ CORRECT — paged params are a typed object; destructure freely
<LookupField infinite pageSize={50} onQueryPage={async ({ query, page, pageSize }) => fetchPage(query, page, pageSize)} />
```

```tsx
// ❌ WRONG — there is no union arg anymore; `{ query }` cannot be destructured from a string
onQuery={async ({ query }: any) => { ... }}
```

**Do NOT** reach for `any` on the query callback — both signatures are precisely
typed now.

### Typed Widget Configs (`type` / `$type`)

Several widget config objects are typed by a `type` (or `$type`) discriminator in v26 —
pass the config **class** as `type` and TypeScript checks the class-specific props. Use
this form instead of loosely-typed object literals.

**Grid/List selection** — `Selection`, `KeySelection`, `PropertySelection`, `SimpleSelection` (from `cx/ui`):

```tsx
import { KeySelection } from "cx/ui";

<Grid
    records={$m.rows}
    selection={{ type: KeySelection, bind: "selection", keyField: "id" }}
/>
```

**Grid/List data adapters** — `ArrayAdapter`, `GroupAdapter`, `TreeAdapter` (from `cx/ui`):

```tsx
import { GroupAdapter } from "cx/ui";

<Grid
    records={$m.rows}
    dataAdapter={{ type: GroupAdapter, groupings: [{ key: { bind: "category" } }] }}
/>
```

**Form-field `dropdownOptions`** — `LookupField`, `DateTimeField`, `ColorField`, `MonthField`:

```tsx
<LookupField
    value={$m.sel}
    options={$m.rows}
    dropdownOptions={{ placement: "down-right", offset: 10, touchFriendly: true }}
/>
```

The `type` class is passed by reference; only the props valid for that class are then
accepted. (Chart axes follow the same `type`-discriminated pattern with `NumericAxis` /
`CategoryAxis` / `TimeAxis` from `cx/charts` — not documented here as charts are out of
scope for the current generator.)

---

### Typed prop forms, and the forbidden bindings → `bindings.md`

The `-expr`/`-tpl`/`-bind` suffixes, `tpl()`/`format()`, aliasing accessor chains into
short variables, raw string bindings for cross-component state, and `window.store` all
moved to [`bindings.md`](bindings.md).

### Controller Method References in Event Handlers

**House style: use `instance.getControllerByType(Ctrl).method()` for every controller
method call** — no-argument calls included. It is fully typed (method name and arguments
are checked, autocomplete works, rename/refactor is safe) and keeps one consistent
pattern everywhere, so it becomes muscle memory. `getControllerByType(Ctrl)` resolves the
controller up the widget tree and returns a typed reference. (For a parent controller
specifically, `getParentControllerByType(Ctrl)` does the same while skipping the current
instance.)

```tsx
// ✅ HOUSE STYLE — typed; use this for every controller call, with or without args
<Button onClick={(e, instance) => instance.getControllerByType(OrderController).saveRecord()} />
<Button onClick={(e, instance) => instance.getControllerByType(OrderController).deleteOrder(orderId)} />
```

The string form `onClick="saveRecord"` is **valid CxJS** — it is NOT a string-path
violation (string-path rules apply only to data bindings `bind()`/`expr()`/`computable()`,
not event-handler method names), so **do not flag existing string handlers as broken**.
It simply isn't the preferred form for new code: it can't pass arguments and gives no
compile-time checking. Prefer the typed form when writing or refactoring.

```tsx
// ✅ ACCEPTABLE — valid CxJS, fine in existing code; just not preferred for new code
<Button onClick="saveRecord" />

// ❌ WRONG - unnecessary JSX expression wrapper around a string literal
<Button onClick={'saveRecord'} />

// ❌ DISCOURAGED — untyped: `controller` is `any`, so method name and args are unchecked
<Button onClick={(e, { controller }) => controller.deleteOrder(orderId)} />

// ❌ WRONG - string paths in data bindings (unrelated to events)
value={bind("$page.name")}
visible={expr("$page.isOpen", (v) => !!v)}
```

**Inline controllers are the exception.** `getControllerByType` needs a controller
**class** to target; an inline `controller={{ … }}` object literal has no class, so
reference its methods with the string form (`onClick="methodName"`). There it is the
correct choice, not a fallback.

### Destructure `store` in Inline Event Handlers

When accessing the store inside an inline event handler, **destructure `store` directly** from the second argument. Do not access it via `controller.store` — that adds an unnecessary indirection.

```tsx
// ❌ WRONG - redundant controller.store chain
onClick={(e, { controller }) => {
    let desc = controller.store.get($page.description);
    controller.store.set($page.flag, true);
}}

// ✅ CORRECT - destructure store from the parameter
onClick={(e, { store }) => {
    let desc = store.get($page.description);
    store.set($page.flag, true);
}}

// ✅ ALSO CORRECT - keep the named instance when you also need a typed controller call
onClick={(e, instance) => {
    let { store } = instance;
    let desc = store.get($page.description);
    store.set($page.flag, true);
    instance.getControllerByType(PhaseController).rejectPhase();
}}
```

**Rules:**

- **ALWAYS** destructure `{ store }` — either from the parameter directly or from a named `instance` variable
- **NEVER** write `controller.store.get(...)` or `controller.store.set(...)` — use `store.get(...)` / `store.set(...)` directly
- If you only need `store`, destructure just `{ store }`
- For a **controller method call** inside the handler, keep the named `instance` and call `instance.getControllerByType(Ctrl).method()` (typed) rather than an untyped `controller.method()` — see [Controller Method References in Event Handlers](#controller-method-references-in-event-handlers)

### Naming: `show` vs `open` for Promise Windows

When using the Window-with-Promise pattern (`show...Window` function), follow this naming convention:

- **`show...Window`** — the exported async function that creates a `Window`, returns a `Promise` (lives in the panel folder). This is the **reusable utility**.
- **`open...Window`** — the controller method that calls `show...Window()`, processes the result, and updates the store. This is the **orchestration layer**.

```tsx
// panel function — creates the Window
export const showEditWindow = (params): Promise<Result | null> => { ... };

// ❌ WRONG - controller method has the same name as the imported function
import { showEditWindow } from './panels/edit-window';
async showEditWindow() {
    let result = await showEditWindow({ ... }); // confusing — which one?
}

// ✅ CORRECT - controller method uses "open" prefix
import { showEditWindow } from './panels/edit-window';
async openEditWindow() {
    let result = await showEditWindow({ ... }); // clear distinction
    if (!result) return;
    // ... handle result, update store, fire events
}
```

**Why this matters:**

- Identical names shadow the import — readers can't tell if it's a recursive call or a delegation
- `show` = creates and returns (library-level), `open` = orchestrates (controller-level)
- Consistent naming makes "find references" and code navigation reliable

### Guard After `await show...Window()`

Promise Windows resolve `false` (onDestroy), `undefined` (cancel/close button), or `null` depending on how the user dismisses them. **Always add a falsy guard immediately after the `await` before using the result.**

```tsx
// ❌ WRONG — no guard, false/undefined flows into store or logic
async openCommentWindow() {
    let comment = await showCommentWindow({ ... });
    this.store.set($page.comment, comment);
}

// ✅ CORRECT — guard and return early
async openCommentWindow() {
    let comment = await showCommentWindow({ ... });
    if (!comment) return;
    this.store.set($page.comment, comment);
}
```

### Presentation components and the parent model → `bindings.md`

Moved to [`bindings.md`](bindings.md) — section "Handing data from a parent to a child
component", where it is stated once for all three mechanisms.

---

## JSX & Component Patterns

### Unnecessary Wrapper Elements

**Never** wrap a single child in a `<div>` (or any container) solely to apply a CSS class that could be added directly to the child. Unnecessary wrappers add DOM depth with no benefit.

```tsx
// ❌ WRONG - wrapper div just to add mb-6
<div className="mb-6">
    <div className="title-overlay" text="Rejection Reason" />
</div>

// ✅ CORRECT - merge the class directly onto the child
<div className="title-overlay mb-6" text="Rejection Reason" />

// ❌ WRONG - flex container around a single element; flex-none on the child is also orphaned
<div className="flex items-center gap-10">
    <Button icon="hgi-cancel-01" className="flex-none" />
</div>

// ✅ CORRECT - remove the wrapper and drop any orphaned flex-child classes
<Button icon="hgi-cancel-01" />
```

**Watch for orphaned flex-child classes:** When removing a flex wrapper, also remove any `flex-none`, `flex-1`, `flex-shrink-0`, etc. from the child — these classes only have meaning when the element is a direct child of a flex container.

#### The test: can the child take the prop the wrapper is carrying?

A wrapper around **one** child exists to carry something — a class, or a `visible` flag.
Ask whether the child can carry it itself. If it can, the wrapper is unnecessary. That is
the whole rule, and it is a lookup, not a judgment call:

| The wrapper is there to carry | Child can take it? | Verdict |
| --- | --- | --- |
| a class | raw HTML element (`<div>`, `<span>`, …) — **always** takes `class`/`className` | wrapper unnecessary |
| a class | `createFunctionalComponent` that **declares `className?: ClassProp`** in its props | wrapper unnecessary |
| a class | `createFunctionalComponent` that does **not** declare `className` | wrapper justified — or better, add the prop to the component |
| a class | `Repeater`, `PureContainer`, `DataProxy`, `Restate`, `ContentPlaceholder` — render no DOM element of their own | **wrapper justified**, and required: there is no element for the class to land on |
| `visible` / `if` | any `createFunctionalComponent` — these **are** inherited automatically, unlike `className` | wrapper unnecessary |
| `visible` / `if` | any raw element or cx widget | wrapper unnecessary |

Two things this makes obvious that the old wording did not:

- **`className` is not inherited but `visible` is.** So a component with no `className`
  prop still never needs a wrapper just to be hidden — `<Note visible={…} />` works even
  though `<Note className="…" />` does not compile. Wrapping it in a `PureContainer` to
  hold the `visible` is dead weight.
- **The non-visual widgets are the real exception**, and for a concrete reason: they emit
  no element. A class on a `Repeater` has nowhere to go, so the surrounding `<div>` is
  doing genuine work — it is the only DOM node those rows can be laid out in.

Merging the wrapper's class onto the child sometimes means **re-choosing the numbers**
(an outer `p-3` and an inner `px-2` do not merge into one padding by arithmetic). Pick the
value the design actually wants; a spacing clash is not a reason to keep the wrapper.

**Spacer div caveat:** An empty `<div class="flex-1 ml-auto" />` between sibling elements is not a wrapper at all — it wraps nothing. When one or more siblings have conditional `visible` props, it absorbs the space unconditionally, so no sibling needs a conditional `ml-auto`. Do **not** flag these.

### Forbidden: the raw `<button>` element — use the `Button` widget or `<div onClick>`

**Never render a raw `<button>` HTML element.** CxJS ships its own `Button` widget
(DS-themed globally via `cx-theme-variables`), so there is no reason to hand-roll a
`<button>` — use the widget for anything that is a button.

When the element is **not** really a button but just a small clickable region whose
layout the `Button` widget's theme would fight — e.g. a full-width row with a
space-between label + trailing icon, transparent over a parent card (the Accordion
item header) — use a **simple `<div>` with `onClick`** instead.

A `<div onClick>` that acts as a **control** must re-add the accessibility a native
`<button>` gave for free: `role="button"`, `tabIndex={0}`, the relevant `aria-*`
(`aria-expanded`, …), and an `onKeyDown` that activates on `Enter` / `Space`. CxJS
forwards all of these on a raw element — any `on*` prop becomes a DOM listener
(`HtmlElement` collects them into its `events` map), and `role` / `tabIndex` /
`aria-*` forward as attributes. Reach for `<div onClick>` only when `Button` doesn't
fit; otherwise default to the widget.

```tsx
// ❌ WRONG — raw <button> element (never do this)
<button type="button" onClick={(e, { store }) => store.toggle($local.open)}>…</button>

// ✅ CORRECT — the cx Button widget
<Button mod="subtle" text="Save" onClick={(e, i) => i.getControllerByType(Ctrl).save()} />

// ✅ CORRECT — a simple clickable region the Button theme would fight, kept operable
<div
    class="accordionitem_header"
    role="button"
    tabIndex={0}
    aria-expanded={expr($local.expanded, (v) => (v ? "true" : "false"))}
    onClick={(e, { store }) => store.toggle($local.expanded)}
    onKeyDown={(e, { store }) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            store.toggle($local.expanded);
        }
    }}
>…</div>
```

### Forbidden: `disabled` on Non-Interactive Elements

**Never** put `disabled` on a raw `<div>` or container element that has no `onClick`
handler. In v26 `disabled` is **not even a valid prop on a raw `<div>`** — it is a
type error (`disabled` is not in `HtmlElementConfig`). Even where a container widget
does accept it, `disabled` on a non-interactive element only adds visual opacity — it
does **not** prevent child buttons from being clicked. Move the disabled logic
directly onto the interactive child elements (`Button`, `TextField`, etc.).

```tsx
// ❌ WRONG - disabled on a non-interactive div (TYPE ERROR in v26); Button only checks isReadOnly
<div className="flex items-center" disabled={computable(cmp.isEditable, (isEditable) => !isEditable)}>
    <Button onClick="addItem" disabled={cmp.isReadOnly} />
</div>

// ✅ CORRECT - disabled logic on the Button itself, plain div for layout
<div className="flex items-center">
    <Button onClick="addItem" disabled={computable(cmp.isEditable, cmp.isReadOnly, (isEditable, isReadOnly) => !isEditable || isReadOnly)} />
</div>
```

### Using `class` and `className` Together

In CxJS, using both `class` and `className` on the same element is **valid and intentional**. CxJS merges both into the final class string. Both `class` and `className` can be used for static strings or dynamic expressions — they are interchangeable in CxJS.

The convention in `createFunctionalComponent` components is:

- `class` — the component's own internal/static classes (defined inside the component)
- `className` — classes passed in from outside (the component's `className` prop, forwarded from the parent)

```tsx
// ✅ CORRECT - class for internal styling, className for externally passed classes
export const MyComponent = createFunctionalComponent(({ className }: Props) => (
    <div class="flex flex-col border border-gray-100 rounded-lg" className={className}>
        <span class="text-sm text-gray-700">Content</span>
    </div>
));

// ✅ CORRECT - expression-driven classes in class
<div class={{ active: isActive, disabled: isDisabled }} className="base-style">
```

Do **not** flag this pattern as a code smell or refactor it into a single attribute.

**A boolean-flag value in the `class` object takes a bare accessor chain — no
`truthy()`.** `class` is a `structured` prop, so cx **binds** each object value to
its store value (`StructuredSelector` → `Binding.get(path).value` for an accessor
chain). So `class={{ expanded: $local.expanded }}` toggles on the runtime boolean
directly. The `!!accessorChain`-always-truthy gotcha (CLAUDE.md gotcha #1) bites
only in **raw JS** (`!!chain`, `chain && …`), never in a cx-bound prop. The same
holds for `visible={$local.expanded}`, `disabled={$m.flag}`, `value={$m.x}`, etc. —
a bare chain is auto-resolved. Reserve `truthy()` / `expr()` for **compound**
predicates or genuine raw-JS truthiness, not for a single already-boolean flag.

```tsx
// ✅ PREFER — bare chain; cx binds it to the boolean value
<div class={{ expanded: $local.expanded }} />
<div visible={$local.expanded} />

// ❌ REDUNDANT — truthy() adds a no-op !! coercion in a bound prop
<div class={{ expanded: truthy($local.expanded) }} />

// ✅ truthy()/expr() still correct for compound or non-boolean predicates
<div visible={expr($m.count, $m.open, (c, o) => c > 0 && o)} />
```

### Bundled cx icons need NO import

Reference a bundled cx glyph by name directly (`icon="search"`, `icon="drop-down"`,
`icon="close"`, `icon="check"`, `icon="clear"`, …) — it is **already registered**.

**Never** write `import "cx/widgets/icons/<name>"`: the side-effect import is a
**no-op** (the glyph is registered regardless) and it **throws TS2882**
("Cannot find module or type declarations for side-effect import …"). Remove any
such import on sight.

```tsx
// ❌ WRONG — unnecessary, and throws TS2882
import "cx/widgets/icons/search";
<Button icon="search" text="Search" />

// ✅ CORRECT — reference the bundled glyph by name, no import
<Button icon="search" text="Search" />
```

The lazy **register-once** rule (CONTEXT.md → Icons & assets / Q10) applies **only
to exported DS SVGs**, never to bundled cx glyphs.

### Invisible Components Skip Reactive Subscriptions

In CxJS, when a component has `visible={false}`, **CxJS does not set up reactive subscriptions** (`expr`, `computable`, `bind`) for that component. There is no performance penalty for having props like `href={expr(...)}` or `text={computable(...)}` on an invisible element — the computation simply never runs.

This means guarding expressions behind visibility checks is **unnecessary and adds noise**:

```tsx
// ❌ UNNECESSARY - guarding expr when component is already invisible
<LinkButton
    visible={action.type === 'navigate'}
    href={action.type === 'navigate'
        ? expr(recordAlias.state, (state) => `/dashboard/items/${state}`)
        : undefined
    }
/>

// ✅ CORRECT - expr is fine on invisible components; CxJS won't evaluate it
<LinkButton
    visible={action.type === 'navigate'}
    href={expr(recordAlias.state, (state) => `/dashboard/items/${state}`)}
/>
```

Do **not** flag reactive expressions on invisible components as a performance issue.

### Omit a prop whose value is already its default

**Before writing a prop, check what the component does without it. If the answer is the
same, leave it off.** A prop that restates the default adds a line, reads as a deliberate
choice over some alternative, and sends the next reader to the component's props file to
find out what it changed — nothing.

This is **not** only about booleans. The value that gets missed most is a **string or enum
default**:

```tsx
// TabbarProps: mod?: "default" | "secondary"  — "Defaults to `default`."

// ❌ WRONG — restates the default; reads as "chosen over secondary"
<Tabbar mod="default">…</Tabbar>

// ✅ CORRECT — the default is the default
<Tabbar>…</Tabbar>

// ✅ CORRECT — a mod worth writing, because it is not the default
<Tabbar mod="secondary">…</Tabbar>
```

Booleans work the same way, and `visible={true}` / `disabled={false}` are the common ones.

**The trap, and it is a real one: do NOT strip a `false` from a prop cx defaults to
`true`.** `<Dropdown matchWidth={false}>` and `<Section pad={false}>` are load-bearing —
deleting them changes the layout. "It looks falsy" is not the test; **the component's
declared default is the test.** Open the props interface (ours) or the widget's config
type (cx's) and read it before deleting anything.

This is the prop-level face of the store rule that an unset key already reads as
`undefined` — see
[Starting state lives in a controller's `onInit`](bindings.md#5-starting-state-lives-in-a-controllers-oninit-and-never-seeds-a-falsy-value).

### Boolean Props Shorthand

- Writing `propName` is equivalent to `propName={true}` - no need for explicit `={true}`

```tsx
// ✅ CORRECT - shorthand for true
<RoleWithIcon showName />
<Button disabled />
<div visible />

// ❌ WRONG - unnecessarily verbose
<RoleWithIcon showName={true} />
<Button disabled={true} />
```

### Boolean Coercion for `visible` (use `truthy()`)

In v26 `visible` is typed `BooleanProp` (i.e. `Prop<boolean>`). Two consequences
that both have the **same fix**:

1. **`!!accessorChain` does NOT work.** `!!` checks whether the accessor *object*
   exists (always truthy if the prop is defined) — it never reads the store value.
2. **A non-boolean accessor chain is a type error.** An `AccessorChain<string>` is
   not assignable to `BooleanProp`, so `visible={$page.selectedRole}` does not
   compile. (The older rule allowed this; it no longer does.)

For both, coerce the runtime value to a boolean with the **`truthy()`** helper (from
`cx/ui`), which returns a typed `Selector<boolean>`. It replaces the older
`expr(x, (v) => !!v)` boilerplate. Prefer the helper; fall back to `expr()` only when
the predicate is more than a truthiness check (e.g. a compound condition).

```tsx
// $window.isOpen is AccessorChain<boolean>; $page.selectedRole is AccessorChain<string>

// ❌ WRONG — !! checks the accessor object, which is always truthy
<div visible={!!$window.isOpen}>Content</div>
<LoadingMask visible={!!loaderState} />

// ❌ WRONG — non-boolean accessor is a type error (string not assignable to BooleanProp)
<AssignRoleWindow visible={$page.selectedRole} ... />

// ✅ CORRECT — truthy() reads and coerces the runtime value
<div visible={truthy($window.isOpen)}>Content</div>
<LoadingMask visible={truthy(loaderState)} />
<AssignRoleWindow visible={truthy($page.selectedRole)} ... />

// ✅ Also correct — a boolean accessor binds directly, no helper needed
<div visible={$window.isOpen}>Content</div>

// ✅ expr() still fine for a compound predicate a helper can't express
<div visible={expr($window.count, (c) => c > 0 && c < 10)}>Content</div>
```

---

## Controller Conventions

### Async Work in `onInit`: Always a Method, Never `.then()`

**NEVER** chain `.then()` on a promise directly inside `onInit`. Any async operation that needs to run on init must be extracted into a dedicated `async` controller method with a `try/catch`, and called from `onInit`.

```tsx
// ❌ WRONG — .then() inside onInit, no error handling, store access inlined
onInit() {
    getPhasesAsync(target.id).then((result) => {
        let phases = result.filter((p) => p.name).map((p) => ({ id: p.name!, text: p.name! }));
        let current = this.store.get($window.filterData);
        this.store.set($window.filterData, { ...current, phases });
    });
}

// ✅ CORRECT — async method with try/catch, called from onInit
onInit() {
    this.loadPhases();
}

async loadPhases(): Promise<void> {
    try {
        let result = await getPhasesAsync(target.id);
        let phases = result.filter((p) => p.name).map((p) => ({ id: p.name!, text: p.name! }));
        let current = this.store.get($window.filterData);
        this.store.set($window.filterData, { ...current, phases });
    } catch (err) {
        showErrorToast({ error: err as FetchError });
    }
}
```

**Why:**
- `.then()` in `onInit` has no error handling — any rejection is silently swallowed
- Async logic inlined in `onInit` is untestable and harder to follow
- The dedicated method is consistent with `loadEntries`, `loadData`, and every other async pattern

### Controller Classes: No `private` Keyword

- **NEVER** use `private` on methods or properties inside CxJS Controller classes
- CxJS Controllers extend `Controller` from `cx/ui` and are assigned to a component's `controller` prop
- TypeScript's `private` is compile-time only and doesn't provide runtime protection in this context

```tsx
// ❌ WRONG - unnecessary private keywords
export default class extends Controller<Model> {
    private readonly DEFAULT_PAGE = 1;

    private async loadData() { ... }
    private removeDuplicates(items) { ... }
};

// ✅ CORRECT - no private keywords needed
export default class extends Controller<Model> {
    readonly DEFAULT_PAGE = 1;

    async loadData() { ... }
    removeDuplicates(items) { ... }
};
```

---

## TypeScript Conventions

### Variable Declarations: const vs let

- Use `const` for literal values (strings, numbers, arrays, objects) that are truly never reassigned — at any scope
- Use `let` for anything assigned from a computation, function call, await, parameter, or ternary
- `const preservedKeys = ['a', 'b']` inside a function is **correct** — it's a literal that never changes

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
[Import Map](#import-map--which-subpackage-exports-what) and the 18-shared-names rule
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

### JSDoc Documentation

When refactoring code, merging components, or adding new functions/components, **always add JSDoc documentation**:

- Include a brief description of what the component/function does
- Document all parameters with `@param` tags
- Add `@returns` if the function returns something meaningful

```tsx
/**
 * Displays a user role with an avatar circle showing initials and optionally the user's name.
 * The avatar style changes based on the role type and whether the user is internal or the current user.
 *
 * @param role - The role type (e.g., Partner) which affects the avatar styling
 * @param name - The user's display name, used to generate initials for the avatar
 * @param className - Optional CSS class for the container element
 * @param badgeClassName - Optional CSS class for the avatar badge/circle
 * @param showName - Whether to display the user's name next to the avatar
 * @param isInternal - Whether the user is internal (affects Partner role styling)
 */
export const UserRoleAvatar = createFunctionalComponent<UserRoleAvatarProps>(
    ({ role, name, className, badgeClassName, showName, isInternal }) => {
        // ...
    },
);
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
