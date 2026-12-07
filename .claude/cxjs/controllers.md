# Controllers and event handlers

**Read this before writing a `controller.ts` or any event handler.** It covers how a
handler reaches a controller method, when a button should not reach one at all (closing a
window), what an inline handler is allowed to do, how the
methods that open a window are named, what has to happen after one of them is awaited, and
the two rules about the controller class itself — async work on init, and the `private`
keyword.

The event-handler half comes first because it is what you hit while writing markup; the
class half is the shape of the file you land in afterwards.

Not here: reading and writing store state from a controller is in
[`bindings.md`](bindings.md), the markup around the handler is in [`jsx.md`](jsx.md), and
where the controller file lives is in [`structure.md`](structure.md).

---

## 1. Event handlers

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

### Close-Only Buttons Use `dismiss`, Not a Controller Call

**A button whose only job is to close the window it sits in gets the `dismiss` prop and
nothing else** — no `onClick`, and no controller method behind it. That covers Cancel,
Close, and anything else that works like the window's own ✕.

It works because cx already wires it up. When a `Window` (or any overlay) has its `visible`
bound to the store, the window makes its own close function, which writes `false` to that
binding, and hands it down to everything inside it. A `Button` with `dismiss` calls that
function when clicked (`cx/src/widgets/overlay/Overlay.tsx` `explore`,
`cx/src/widgets/Button.tsx` `attachProps`). The ✕ in the window's header is built the same
way. So a controller method that sets the same flag to `false` is a second, longer route to
something the window already does.

- **Use `dismiss`** when all the handler would do is close the enclosing window or overlay.
- **Call a controller** (the typed house style above) only when closing comes with real
  work: saving, throwing away a draft that lives *outside* the window's own state,
  navigating, re-reading data. That method closes the window itself, as part of the work.
- **A controller method whose whole body is setting the visible flag to `false` should not
  exist.** Delete it and put `dismiss` on the button. If another method was calling it, write
  the one `store.set(…, false)` inline there.

```tsx
// ✅ Cancel only closes — the Window's own close function does it
<Button text="Cancel" dismiss />

// ✅ Save does work, and closing is part of that work — this one stays a controller call
<Button mod="primary" onClick={(_e, instance) =>
    instance.getControllerByType(DevicesPageController).saveEdit()} />

// ❌ A controller method that only repeats what `dismiss` already does
<Button text="Cancel" onClick={(_e, instance) =>
    instance.getControllerByType(DevicesPageController).closeEdit()} />
// controller.ts
closeEdit() { this.store.set($devices.edit.open, false); }
```

Two details from the source, so neither is a surprise. `dismiss` runs **after** the
button's own `onClick`, and an `onClick` that returns `false` stops it — so a button can do
a little work and still close via `dismiss`. And the window's `overlayWillDismiss`, if it
has one, runs before the flag is written and can stop the close by returning `false`; that
is the place for an "unsaved changes?" guard, and it covers Cancel and the ✕ at once. (Not
`onBeforeDismiss`: the prop is declared, but in cx 26.4 the component overwrites it with its
own function and never calls yours — `Overlay.tsx` around lines 811–851.)

This rule does not change how real controller calls are written. The typed house style
above stands; this only removes calls that should not be there.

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

