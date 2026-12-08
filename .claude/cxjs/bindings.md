# Store access, accessors and data flow

Read this before writing any `model.ts`, any `controller.ts`, or any markup that reads or
writes shared data. Markup rules are in [`jsx.md`](jsx.md), controller structure in
[`controllers.md`](controllers.md), which package exports what in [`api.md`](api.md).

## 1. One `$m` per model, and it lives in `model.ts`

When a component folder has a `model.ts`, the `createModel` call **must** live in `model.ts`
as a **named `export const $m`**. All other files (`index.tsx`, `controller.ts`) import it
from there. **Never** create a duplicate proxy in another file.

> **Note on naming:** `createModel` is the v26 short form. The original name
> `createAccessorModelProxy` is a retained alias for the **identical** function —
> the two are fully interchangeable. This doc uses `createModel`; existing code (or
> generated output) using `createAccessorModelProxy` is equally correct and need not
> be changed.

```tsx
// model.ts — single source of truth
export type Model = { $page: { name: string }; $values: Item[] };
export const $m = createModel<Model>();

// controller.ts — import the proxy
import { $m, Model } from "./model";
export default class extends Controller<Model> {
    onInit() {
        this.store.get($m.$page.name);
    }
}

// index.tsx — import the SAME proxy (not a new one)
import { $m, MyComponentProps } from "./model";
// ❌ WRONG - creating a duplicate proxy
// let cmp = createModel<Model>();
```

**Rules:**

- **ONE** `createModel` per Model, exported as **`export const $m`** from `model.ts`
- Import as **`{ $m }`** (named import) consistently across `controller.ts` and `index.tsx`
- **NEVER** call `createModel` in `index.tsx` or `controller.ts` — always import from `model.ts`
- **NEVER** use aliased destructuring to rename accessor proxy keys (e.g., `{ $tab: $page }`). This pattern silently keeps the old variable name in scope while the model uses the new name, creating a mismatch. IDE rename (F2) can produce this accidentally.
- **Exception:** Single-file components without a folder (no `model.ts`) may declare the proxy inline in the component file

```tsx
// ❌ WRONG - aliased destructuring renames the export back to the old name
export const { $tab: $page, $record } = createModel<PageModel>();
//             ^^^^^^^^^^^^  $page is still used everywhere — the rename did nothing

// ✅ CORRECT - destructure with the actual model key name
export const { $tab, $record } = createModel<PageModel>();
```

`createModel` comes from `cx/data`; the `AccessorChain<T>` type comes from `cx/src/core`.
Full import map: [`api.md`](api.md).

## 2. Typed accessor chains, never string paths

- **NEVER** use string paths like `bind("$window.name")` — always use typed accessor chains
- If an accessor chain doesn't exist in the model, **add it to the model type**

```tsx
const { $window } = createModel<WindowModel>();

// ❌ WRONG - string paths are untyped and error-prone
value={bind("$window.comment")}
visible={expr("$window.isOpen", (isOpen) => !!isOpen)}
text={computable("$record.name", (name) => name.toUpperCase())}

// ✅ CORRECT - typed accessor chains; bind() is implicit, so both of these are equivalent
value={$window.comment}
value={bind($window.comment)}

// ✅ expr() and computable() are always written out explicitly
visible={expr($window.isOpen, (isOpen) => !!isOpen)}
text={computable($record.name, (name) => name.toUpperCase())}
```

```tsx
// If you need a new property, add it to the model type first:

// ❌ WRONG - using string path for missing property
value={bind("$window.newField")}

// ✅ CORRECT - add to model, then use accessor chain
interface WindowModel {
    comment: string;
    isOpen: boolean;
    newField: string;  // Add the new property
}

const { $window } = createModel<WindowModel>();
value={$window.newField}
```

**Two exceptions:**

- CxJS global store paths like `'url'` are framework-provided and not part of the component
  model. Using `this.store.get('url')` is acceptable — do not flag it.
- Dynamic string path concatenation (e.g., `` `${$page.map.toString()}.${dynamicKey}.value` ``)
  is acceptable when the store keys are determined at runtime and cannot be expressed as
  static accessor chains. Prefer `this.store.update()` with an immutable update when
  practical, but dynamic string paths are a pragmatic trade-off for deeply nested dynamic
  keys.

### 2.1 Field names come from the record's type, not from the label on screen

Figma knows only what the screen says ("Device Name", "MGM IP") and what the designer
called the frames. Names invented from those differ from one run to the next and from
one developer to the next. So:

- **If the project already has a type for the record** — from the API client, or the
  shared stand-in data in `src/app/data/` (e.g. `Device { name, location, managementIp }`
  in `src/app/data/devices.ts`) — **use its field names**, even when the label says
  something else. "MGM IP" is only the label on `managementIp`.
- **Only when no type exists yet**, take the name from the label in camelCase, treat an
  acronym as one word (`MGM IP` → `mgmIp`), and mark each such field
  `// TODO: align with the API type`.
- **The branch the state sits under is not invented either.** It is the page's own branch
  from its `model.ts` (`$devices`), per [`structure.md`](structure.md#2-a-pages-store-branch-is-its-own-and-it-is-not-page);
  a modal's state is a key inside it (`$devices.edit`), not a new top-level name.

```ts
// ❌ names made up from the labels, although Device already exists
interface EditDevice { deviceName: string; mgmIp: string; locationId: string; }
this.store.set($m.editDevice.mgmIp, record.managementIp);

// ✅ the record type's own names, under the page's branch
interface DeviceEdit { location: string; managementIp: string; }
this.store.set($devices.edit.draft.managementIp, record.managementIp);

// ✅ no type yet — derived from the label, flagged
interface PortEdit {
    vlanId: string; // TODO: align with the API type
}
```

Why: the field names are the contract with the data. Names taken from the record line up
with the API the day it arrives; names taken from labels have to be renamed across every
file when it does, and two screens of the same record end up disagreeing on what to call it.

## 3. Typed prop forms, never the `-expr` / `-tpl` / `-bind` suffixes

- **The `-expr`/`-bind`/`-tpl` suffix syntax does not work in this project at all** — so this
  is never a preference, it is the only working form. Use `visible={expr(...)}`,
  `text={computable(...)}`, `value={$m.field}`; the typed forms are also the only ones with
  type safety, IDE navigation and safe rename. The suffix form requires the `transform-cx-jsx` Babel/SWC plugin, which this project does not use (it is TS-first via `jsxImportSource: "cx"`). A suffix prop **typechecks but is never transformed** — it leaks to the DOM as a dead attribute and the binding silently does nothing. Where a string expression is genuinely unavoidable (runtime-only vars — see the exception), use the **object form** `{{ expr: "…" }}` / `{{ bind: "…" }}` / `{{ tpl: "…" }}`, which works without the plugin.

```tsx
// ❌ BROKEN — suffix syntax is never transformed in this project (no plugin); leaks as a dead DOM attr
visible-expr={`{$page.status} === 'active'`}
text-tpl="{$record.name} ({$record.count})"
value-bind="$page.comment"

// ✅ PREFER — typed accessor chains
visible={expr($page.status, (s) => s === 'active')}
text={tpl($record.name, $record.count, "{0} ({1})")}
value={$page.comment}
```

**For string templating, prefer the typed `tpl()` form.** `tpl(acc, …, "{0} {1}")`
uses positional placeholders and supports formatting (`{1:n;0}`) and null text
(`{0|Guest}`) — it is the typed replacement for both `text-tpl="..."` and a
`computable` that only concatenates values. Reserve `computable` for text that depends
on real logic (conditionals, derived values).

**For formatting a single value, prefer `format()`.** `format(acc, "n;2", "N/A")`
(number with 2 decimals; optional null text) beats `computable(acc, (v) => ...)` for
plain number/date/percent display. The format string is CxJS's own syntax (`"n;2"`,
`"p;0"`, `"d"`).

```tsx
// ✅ typed templating and formatting
text={tpl($record.firstName, $record.lastName, "{0} {1}")}
text={tpl($record.name, $record.age, "{0} is {1:n;0} years old")}
text={format($product.price, "n;2", "N/A")}
```

**Exception:** CxJS `Repeater` variables like `$index` have no accessor chain — they exist
only as runtime string-expression variables. Use the **object form** `{{ expr: "…" }}`
(the `-expr` suffix won't transform in this project):

```tsx
// ✅ OK — $index has no typed accessor chain; object form works without the plugin
visible={{ expr: `{$index} < ${maxVisible}` }}
autoFocus={{ expr: "{$index} == 0" }}
```

## 4. Expression helpers (typed boolean/string selectors)

v26 provides typed helper functions (from `cx/ui`) that build reactive selectors from
accessor chains — use them instead of hand-writing `expr(x, (v) => ...)` for common
checks. Each boolean helper returns `Selector<boolean>` and works anywhere a
`BooleanProp` is expected (`visible`, `disabled`, etc.).

| Helper                                                  | Checks                            |
| ------------------------------------------------------- | --------------------------------- |
| `truthy(acc)` / `falsy(acc)`                            | Runtime truthiness / falsiness    |
| `isTrue(acc)` / `isFalse(acc)`                          | Strict boolean check              |
| `hasValue(acc)`                                         | Non-null / non-undefined          |
| `isEmpty(acc)` / `isNonEmpty(acc)`                      | Empty / non-empty string or array |
| `equal(acc, v)` / `notEqual(acc, v)`                    | Loose equality / inequality       |
| `strictEqual(acc, v)` / `strictNotEqual(acc, v)`        | Strict equality / inequality      |
| `greaterThan(acc, v)` / `lessThan(acc, v)`              | Numeric `>` / `<`                 |
| `greaterThanOrEqual(acc, v)` / `lessThanOrEqual(acc, v)`| Numeric `>=` / `<=`               |

```tsx
<div visible={truthy($m.user.name)} />       // replaces expr(name, (n) => !!n)
<div visible={isNonEmpty($m.items)} />       // replaces expr(items, (i) => i.length > 0)
<div visible={greaterThan($m.age, 18)} />    // replaces expr(age, (a) => a > 18)
```

Fall back to `expr()` / `computable()` for predicates these don't cover — compound
conditions, transformations, or multi-accessor logic.

## 5. Starting state lives in a controller's `onInit`, and NEVER seeds a falsy value

Two rules, both easy to get wrong at once.

**1. Seed in `onInit`, not at module level.** A surface's starting state belongs to that
surface, set from its own `Controller.onInit`. Never call `store.init(...)` beside
`new Store()` in the entry file.

```tsx
// ❌ entry file seeds two surfaces' state at module load
const store = new Store<AppModel & ShowcaseModel>();
store.init($page.active, "button");
store.init($m.$app.navCollapsed, false);

// ✅ each surface seeds its own, in its own controller
export class AppController extends Controller {
    onInit() {
        this.store.init($m.$app.navGroups.resourceModeling, true);
    }
}
```

Why: the entry file otherwise has to change every time either surface grows a setting,
it writes the catalog's keys even when only the app is on screen, and module-level code
runs before any widget exists, so a default can never be derived from the address or a
saved preference without moving it.

Put the controller on a `PureContainer` **above** the frame, not inside it — a frame
reads its own flags while rendering, and a controller nested inside seeds them a beat
late and flashes the wrong state.

**2. NEVER `init` an empty value.** An unset key already reads as `undefined`, which is
exactly what `false` / `null` / `undefined` / `""` / `{}` / `[]` mean to every CxJS read.
The call is pure noise: it adds a line, implies the key is special, and buys nothing.

```tsx
// ❌ none of these do anything
this.store.init($m.$app.navCollapsed, false);
this.store.init($page.expandedGroups, {});
this.store.init($m.$app.selected, null);
this.store.init($m.$app.tags, []);
this.store.init($page.query, "");

// ✅ seed ONLY a value that differs from unset
this.store.init($page.active, "button");
this.store.init($m.$app.navGroups.resourceModeling, true);
```

**And a seed the readers already supply is noise too, even when it is not empty.** The
test is not "is this value falsy" — it is "does anything behave differently if I leave it
out". A list's page number is the standing example: `1` is truthy and does differ from
unset, so the letter of the rule allows it — but the pager and the slicer both read an
unset page as page one, so seeding it changes nothing on screen and adds a line that
looks load-bearing.

```tsx
// ❌ every reader already falls back to page 1
this.store.init($devices.page, 1);
```

If a seed is genuinely needed, that is a fact about the READER — go and find the reader
that cannot cope with an unset slot, and decide there whether to seed the slot or to fix
the reader. Usually the reader is the right place: a function that only works when
somebody remembered to seed it is a function with a trap in it.

This is safe by construction, not by luck — check `cx/src/data/Binding.ts`:

- **Reads** compile to an optional-chained getter (`x?.["a"]?.["b"]`), so a missing
  parent never throws.
- **Writes** rebuild the path with `Object.assign({}, o[part])`, and
  `Object.assign({}, undefined)` is `{}` — so `store.set($page.expandedGroups.Network,
  true)` creates `expandedGroups` on the way down. An empty-object seed is never needed
  to "make the container exist".
- `truthy()` / `falsy()` and `visible` treat `undefined` as false already.

**Corollary for props.** The same logic applies to JSX props — a prop equal to its own
default is the same nothing as seeding `false` over an unset key. That rule has its own
heading, because it gets broken while writing markup, not while writing a controller:
see [Omit a prop whose value is already its
default](jsx.md#omit-a-prop-whose-value-is-already-its-default) in `jsx.md`.

## 6. Handing data from a parent to a child component

### 6.1 The pattern, stated once

A component in its own folder **never** imports `$page` (or any accessor) from its
parent's model to read data. Instead it:

1. Declares `AccessorChain<T>` props in its `model.ts`
2. Receives the data from the parent via JSX props
3. Re-labels it into its own model with `Restate`/`PrivateStore` or `DataProxy`
4. Reads everything through `$m.*`

Direct `$page` access creates tight coupling — the component cannot be reused or tested
independently.

```tsx
// ❌ WRONG — presentation component imports $page from parent model
import { $page } from "../../model";
export const ProfileSection = createFunctionalComponent(() => (
    <LabelValuePair value={$page.profile.data.displayName} />
));

// ✅ CORRECT — receives data via props, re-labels with DataProxy, reads local $m
import { $m, ProfileSectionProps } from "./model";
export const ProfileSection = createFunctionalComponent(
    ({ profile }: ProfileSectionProps) => (
        <DataProxy data={{ profile }}>
            <LabelValuePair value={$m.profile.displayName} />
        </DataProxy>
    ),
);
```

**Exception:** Importing a parent accessor is acceptable when the component needs to
set/toggle a parent-owned UI flag (e.g., `$page.dropdownVisible`) that is not part of its
own data flow.

### 6.2 Four rules that hold whichever mechanism you use

1. **Data handed in from the parent sits at the ROOT of the model, not under `$page`.**
   `data={{ details }}` maps the prop name to a root-level `details` key. Owned state
   stays under `$page` (or, for a component with no controller of its own, also at root —
   see 6.4).
2. **In the markup, read through `$m.*` — never through the prop.** After
   `data={{ details }}`, both `$m.details.…` and the incoming `details.…` chain resolve to
   the same value. `$m.*` is the rule: it is the component's own name for its own data, and
   it keeps reads pointing at the local model rather than back out at the parent's paths.
   (A controller class is not in markup scope — there you use the model's own exported
   chains, as in 6.4 B2.)
3. **The prop keeps its name; the accessor leaves the import.** When a prop and a model
   accessor share a name (`details`), let the prop shadow the import — that is deliberate.
   Drop the shadowed accessor from the model import so there is exactly one `details` in
   the file. **Never rename the prop to dodge the clash.**
4. **`DataProxy` forwards no DOM props.** It is non-visual, so `className`, `style` and
   `visible` do not reach its children. Re-apply them explicitly to an inner element.

```tsx
// ✅ rules 2 and 3 together
import { $tab, ItemsTabProps } from "./model";
// `details` is NOT imported from model — the prop takes that name

export const ItemsTab = createFunctionalComponent(
    ({ details, parentId }: ItemsTabProps) => (
        <DataProxy data={{ details, parentId }}>
            <PureContainer controller={Controller}>
                {/* read through $m — not through the `details` prop */}
                <div visible={expr($m.details.data.isReady, (ready) => !ready)} />
                <Card records={$tab.items.data.items} />
            </PureContainer>
        </DataProxy>
    ),
);

// ❌ WRONG — renaming the prop to avoid the shadowing adds noise for nothing
({ details: detailsProp, parentId }: ItemsTabProps) => (
    <DataProxy data={{ details: detailsProp, parentId }}>…</DataProxy>
);
```

```tsx
// rule 4 — MyComponentProps must declare `className?: ClassProp` for this to type-check
export const MyComponent = createFunctionalComponent(
    ({ data, className }: MyComponentProps) => (
        <DataProxy data={{ data }}>
            {/* ❌ <div class="internal-class"> — className silently lost */}
            {/* ✅ re-applied explicitly to the inner element:            */}
            <div class="internal-class" className={className}>
                <span text={$m.data.name} />
            </div>
        </DataProxy>
    ),
);
```

When extracting a component into a `DataProxy`, always diff against the original to verify
no DOM props were silently dropped.

### 6.3 Case A — `Restate` (same thing as `PrivateStore`): an isolated sub-store, two-way bound

`Restate` re-labels the props **and** gives the subtree its own isolated store, bound both
ways: a change inside updates the parent's value automatically.

> **`PrivateStore` IS `Restate`.** Not a variant, not a wrapper — the same class under a
> second name (`cx/src/ui/Restate.tsx`: `export const PrivateStore = Restate`). Both names
> are exported from `cx/ui` and from `cx/widgets`, so use whichever the file already
> imports; the repo uses `PrivateStore` where the sub-store holds state the component owns
> rather than borrows, which is a naming habit, not a behavioural difference.

```tsx
// Component props accept AccessorChain from external stores
interface QuantityPickerProps {
    quantity: AccessorChain<number>;
    minValue?: number;
}

// Local model for internal component state
type QuantityPickerModel = {
    quantity: number;
};

const $m = createModel<QuantityPickerModel>();

export const QuantityPicker = createFunctionalComponent(
    ({ quantity, minValue = 1 }: QuantityPickerProps) => {
        return (
            {/* Restate re-labels the external AccessorChain into the local $m store */}
            <Restate
                data={{ quantity }}
                controller={{
                    // `this` must be typed as Controller<Model> for `this.store`
                    // to resolve — an inline controller object does not infer it.
                    decreaseQuantity(this: Controller<QuantityPickerModel>) {
                        // Use local $m accessor inside Restate
                        this.store.update($m.quantity, (qty) => Math.max(minValue, qty - 1));
                    },
                }}
            >
                {/* Inside Restate, use local $m accessors */}
                <NumberField value={$m.quantity} />
                <Button
                    onClick="decreaseQuantity"
                    disabled={expr($m.quantity, (qty) => qty <= minValue)}
                />
            </Restate>
        );
    }
);

// Usage - pass external accessor chain
<QuantityPicker quantity={$page.itemCount} />
<QuantityPicker quantity={$record.quantity} minValue={0} />
```

**Key points:**

- Changes in the component automatically update the external store (two-way binding)
- **Inline controller methods need a typed `this`:** write `methodName(this: Controller<Model>)` so `this.store` resolves — an inline `controller={{ … }}` object literal does not infer `this` as a Controller. Import `Controller` from `cx/ui`.
- **It is a store BOUNDARY, and every descendant inherits it.** A child inside it reads
  the outer model as `undefined` and its writes never escape. Two traps this has already
  caused — a nav group cut off from the app store, and `data={{…}}` reverting on the next
  click because it is re-applied whenever the parent store version bumps — are written up
  per-component in [`../figma-component-findings.md`](../figma-component-findings.md). Do not use
  `data={{…}}` to seed mutable local state; seed it from a controller's `onInit` (§5).

### 6.4 Case B — `DataProxy`: a non-visual re-label, no store of its own

`DataProxy` renders no element and creates no sub-store. It only makes the parent's data
readable under local names. Two model shapes, depending on whether the component has a
controller class.

**B1 — no controller of its own: a flat model, everything at root.**

```tsx
// model.ts — flat model, single $m export
import { createModel } from "cx/data";
import { AccessorChain } from "cx/src/core";

export interface ProfileSectionProps {
    profile: AccessorChain<ProfileData>;
}

export type ProfileSectionModel = {
    infoCollapsed: boolean; // owned by this component
    profile: ProfileData;   // handed in by the parent, re-labelled by DataProxy
};

export const $m = createModel<ProfileSectionModel>();

// index.tsx — import $m, use DataProxy to re-label the props
import { $m, ProfileSectionProps } from "./model";

export const ProfileSection = createFunctionalComponent(
    ({ profile }: ProfileSectionProps) => (
        <DataProxy data={{ profile }}>
            <CollapsibleSection
                title={expr($m.profile.displayName, (name) => name || "N/A")}
                collapsed={$m.infoCollapsed}
            >
                <LabelValuePair label="ID" value={$m.profile.id} />
                <LabelValuePair label="Owner" value={$m.profile.ownerName} />
            </CollapsibleSection>
        </DataProxy>
    ),
);

// Parent usage — pass the data accessor chain
<ProfileSection profile={$page.profile.data} />;
```

- **Single `export const $m`** — not destructured (no `{ $page, $record, profile }`)
- **No `controller.ts` of its own** — handlers reach an ancestor controller with
  `instance.getControllerByType(Ctrl).method()`, the same call used everywhere else (see
  [`controllers.md`](controllers.md))

**B2 — with a controller class: borrowed data at root, owned state under `$page`.**

The re-labelled data appears in the controller's store automatically — no factory function
or constructor parameters needed.

```tsx
// model.ts — borrowed data at root level (bridged via DataProxy), owned state under $page
export interface PageModel {
    $page: {
        items: ListState<Item[]>;
        search: string;
        state: { selection: string[]; pageActive: number };
    };
    details: ListState<DetailsData>; // borrowed from parent
    parentId: string; // borrowed from parent
    $record: Item;
}

export interface ItemsTabProps {
    details: AccessorChain<ListState<DetailsData>>;
    parentId: AccessorChain<string>;
}

export const { $page, $record, details, parentId } =
    createModel<PageModel>();

// controller.ts — access borrowed data through model accessor chains
export default class extends Controller<PageModel> {
    async onLoadItems() {
        let id = this.store.get(parentId); // bridged via DataProxy
        let status = this.store.get(details.data.status); // bridged via DataProxy
        let search = this.store.get($page.search); // owned state
    }
}

// index.tsx — DataProxy re-labels the props into the controller's store
export const ItemsTab = createFunctionalComponent(
    ({ details, parentId }: ItemsTabProps) => (
        <DataProxy data={{ details, parentId }}>
            <ItemsTable controller={Controller} items={$page.items} />
        </DataProxy>
    ),
);

// Parent usage — pass accessor chains as props
<ItemsTab details={$page.details} parentId={$route.id} />;
```

- The controller class reads borrowed data via the model's accessor chains — no special
  wiring needed.
- This makes parent-child data dependencies **explicit** through component props
- Files that don't receive props (like `columns.tsx`) import the accessor chain from
  `model.ts` as usual

### 6.5 Which model shape to use

| Pattern                                             | Use when                                                                                      |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Flat `$m` (no controller)                           | Presentation components that display data and delegate actions to an ancestor controller      |
| Destructured `{ $page, $record }` (with controller)  | Components with their own controller that manage data loading, complex state, and logic       |

A modal follows the same split: usually it has no controller of its own and its methods
sit on the opener's controller; only a modal with a lot of logic of its own gets a folder
and a controller. The rule and examples are in
[`structure.md` → Where a modal's controller lives](structure.md#where-a-modals-controller-lives).

## 7. Forbidden

### 7.1 Aliasing accessor chains into short variables

- **NEVER** assign an accessor chain (or part of one) to a short variable like `let d = $parentPage.details.data`
- Accessor chains are proxy objects, not data — aliasing them into `d` makes them look like real data values
- `d.name` reads like a value access, not a store path — it obscures intent
- Always use the full accessor path in `store.set()`/`store.get()` calls
- To reduce repetition, destructure the **data** side (e.g., API response), not the accessor side

```tsx
// ❌ WRONG — accessor chain aliased into a short variable
let d = $parentPage.details.data;
this.store.set(d.name, name);

// ✅ CORRECT — full accessor path, destructured data values
let { name, ownerName } = await getDetails(id);
this.store.set($parentPage.details.data.name, name);
this.store.set($parentPage.details.data.ownerName, ownerName);
```

### 7.2 Raw string bindings for cross-component state

- **NEVER** use raw string `-bind` props (e.g., `visible-bind={'showDialog'}`) to couple a child component to a store key owned by another component
- **ALWAYS** expose the store key through the child's typed Model and use accessor chains

```tsx
// ❌ WRONG - raw string creates invisible coupling to a key set elsewhere
<EditDialog visible-bind={'showDialog'} values={cmp.value} />

// In the parent controller:
this.store.set('showDialog', true);   // raw string — no type safety

// ✅ CORRECT - child's Model owns the key, parent uses a typed accessor or passes a prop
// Option A: child model declares showDialog, parent sets it via typed accessor
<EditDialog visible={$parentPage.showDialog} values={cmp.value} />

// Option B: use expr with a typed accessor
<EditDialog visible={expr($page.showDialog, (v) => !!v)} values={cmp.value} />
```

**Why:** `-bind={'someString'}` is a raw string store path, so it bypasses type checking
entirely. If the child's Controller references `$m.showDialog` but the parent binds via a
different string, refactoring either side silently breaks the connection — and the coupling
is invisible: no import, no type, no IDE "find references" support.

**Exception:** Inside `Repeater` with `recordAlias`, runtime-scoped alias keys have no typed accessor — use the **object form** for them (e.g., `text={{ bind: "$dependentItem" }}`, `` visible={{ expr: `{$index} < 1` }} ``). The `-bind`/`-expr` suffix form is **not** an option here: it requires the transform plugin this project doesn't use, so it would silently no-op. Introducing a typed model for each repeater alias would be excessive overhead, so the object-form string key is the pragmatic path.

### 7.3 Accessing the store via `window.store`

- **NEVER** access the CxJS store through `window.store` or `(window as any).store`
- **ALWAYS** use `this.store` inside controllers (including inline controllers) with proper accessor chains

```tsx
// ❌ STRICTLY FORBIDDEN - accessing store through window global
let value = (window as { store?: Store }).store?.get(
    "$page.someData.field",
);
let data = (window as any).store.get("$page.someData");
window.store?.set("$page.field", value);

// ✅ CORRECT - use this.store with typed accessor chains
let value = this.store.get($page.someData.field);
let data = this.store.get($page.someData);
this.store.set($page.field, value);
```

**Why:** `window.store` is a global mutable reference with no type safety, it couples the
component to a global that may not exist, it bypasses CxJS's store scoping and data flow,
and it makes the component impossible to test in isolation. `this.store` is always
available inside CxJS controllers and inline controller objects.
