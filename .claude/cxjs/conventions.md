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

---

## Figma Layout → CxJS: Implementation Workflow → `../figma-to-cxjs-mapping.md`

The whole entry-point workflow — widget-first decomposition, identifying a node by the
mapping table rather than its design name, the mapping kinds + the seed mapping table,
variants→`mod`, off-variant tweaks reported not reproduced, the catalog protocol +
no-rebuild guard, unknowns→report, and the acceptance bar — moved into the opening section
of [`../figma-to-cxjs-mapping.md`](../figma-to-cxjs-mapping.md), which is where the rest of
the mapping rules already lived.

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
