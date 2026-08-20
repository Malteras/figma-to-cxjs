# The CxJS API surface: imports, the app shell, routing, widget configs

**Read this when you need to know which package a name comes from**, when you are building
the app shell or adding an address (`src/app/routes.tsx`, `src/app/index.tsx`), or when a
widget takes a config object rather than plain props.

The import map comes first, because it is the part consulted most and the part most often
got wrong — a widget imported from the wrong subpackage compiles and then throws at
runtime. Read it together with the rule right under it: eighteen names are exported by both
`cx/ui` and `cx/widgets`, and neither one is the "correct" one.

Not here: markup and props are in [`jsx.md`](jsx.md), store access in
[`bindings.md`](bindings.md), controllers in [`controllers.md`](controllers.md), and the
rule about not importing our own files through a barrel is in
[`typescript.md`](typescript.md#import-conventions) — that rule does **not** apply to the
`cx` package, as the shared-names section below spells out.

---

## 1. Which package exports what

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
points.** That rule ([Import Conventions](typescript.md#import-conventions)) is about files in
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

---

## 2. The app shell and routing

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

---

## 3. Widget config shapes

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

