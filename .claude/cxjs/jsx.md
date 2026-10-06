# Writing markup: JSX & component patterns

**Read this before writing or editing any `index.tsx`** — a component's markup, a page's
markup, a showcase entry. It covers what raw HTML elements and functional components accept
as props, how to show and hide things, when a wrapper element earns its place, and which
props to leave off entirely.

Read it in order the first time. The parts build: sections 1 and 2 establish which props
land where and which are inherited, and the wrapper test in section 3 is a straight
consequence of those facts — it does not stand on its own.

Not here: reading and writing store state, the `$m` accessor, `expr`/`tpl`, `Restate` and
`DataProxy` are all in [`bindings.md`](bindings.md). Which package a widget is imported
from, and widget config shapes, are in [`api.md`](api.md). Styling rules are in
[`../css-conventions.md`](../css-conventions.md).

---

## 1. What raw elements and functional components accept

Four facts everything below leans on: a raw `<div>` or `<span>` takes `visible`; it also
takes `mod`; `class` and `className` can both sit on the same element; and a component made
with `createFunctionalComponent` gets `visible` for free but does **not** get `className`
unless it asks for it.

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
in its props and apply it explicitly to an inner element (see
[`bindings.md`](bindings.md) § 6.4, the `DataProxy` case).

```tsx
// ⚠️ WORKS, but not advised - a plain element config takes no props of its own
export const MyComponent = (
    <PureContainer controller={Controller}>
        <Card ... />
    </PureContainer>
);

// So every use has to be surrounded by a cx component that carries the prop for it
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

**Side note — the first form is not broken, just worse.** Exporting a plain element
config and surrounding it with a `PureContainer` at every use site compiles and runs
correctly; the config genuinely cannot take a prop itself, so the surrounding cx
component is required and is doing real work. What you lose is one line per use site
and the ability to pass anything in. Prefer `createFunctionalComponent`: it takes
`visible` and the other control props directly, so nothing has to be wrapped.

**Rules:**

- Use `createFunctionalComponent` for components that need to be used with JSX props
- Control props like `visible`/`if`/`controller`/`layout` are inherited automatically — no need to define them
- `className`/`class` are **not** inherited — declare `className?: ClassProp` in the props if the component must accept one, then apply it to an inner element
- Only define custom props in `model.ts` when the component needs additional non-CxJS props

---

## 2. Showing and hiding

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

## 3. Wrappers: does this element earn its place?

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

### Grouping siblings when a wrapper `<div>` would do harm — use `PureContainer`

The reverse case: a chunk of JSX has two or more top-level elements and must **not**
introduce a wrapper `<div>` — for instance the children are flex items whose growth a
wrapper would swallow. Use `PureContainer` from `cx/ui`: the CxJS primitive that holds
children and renders no element of its own. It is what `createFunctionalComponent` uses
internally, via `UseParentLayout`.

```tsx
// ✅ CORRECT — groups the two nav blocks without becoming a flex item itself
<PureContainer>
    <NavPrimary />
    <NavFooter />
</PureContainer>
```

Two ways of grouping that look like they work and must never be used:

- **Never a bare JS array** (`const rows = [<div/>, <div/>]`) — that leans on the runtime
  happening to flatten children, states nothing about intent, and is not how CxJS is
  written.
- **Never a `<>…</>` fragment** — `cx/jsx-dev-runtime` re-exports only `jsxDEV`/`jsxsDEV`,
  never `Fragment`, so a fragment resolves in a production build but takes the whole module
  graph down under Vite's dev server. `Fragment` exists **only** on `cx/jsx-runtime`.

If the group also takes props and is reused, promote it to a `createFunctionalComponent`
instead.

---

## 4. Props: write only what changes something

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

---

## 5. Never write these in markup

### Forbidden: the `<cx>` wrapper

This project is TS-first (`jsxImportSource: "cx"`, no `transform-cx-jsx` plugin), so CxJS
processes JSX directly — the legacy `<cx>…</cx>` wrapper is **not** required and must be
omitted in new code. Write `createFunctionalComponent(() => <div>…</div>)`, not
`createFunctionalComponent(() => <cx><div>…</div></cx>)`. The wrapper still compiles for
backward compatibility; that is not a reason to add one.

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

The lazy **register-once** rule (GLOSSARY.md → Icons & assets / Q10) applies **only
to exported DS SVGs**, never to bundled cx glyphs.
