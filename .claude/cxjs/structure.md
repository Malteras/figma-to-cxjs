# Where a file goes, and what it is called

**Read this before creating any new folder or file** — a component, a page, a model, a
controller. It covers the shape of a component folder and the shape of a page folder: which
files exist, what each one is allowed to contain, how folder names follow the address bar,
and what the store branch behind a page is called.

Nothing here is about the code *inside* those files. Markup rules are in
[`jsx.md`](jsx.md), store access and the `$m` accessor in [`bindings.md`](bindings.md),
controller structure in [`controllers.md`](controllers.md), plain TypeScript style in
[`typescript.md`](typescript.md).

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
- Export all interfaces (no JSDoc by default — comment only a deliberate departure from the
  design; see [`typescript.md`](typescript.md))
- Import types in `index.tsx` from `./model`
- Keep `model.ts` focused on types — the only runtime code allowed is `export const $m = createModel<Model>()` (see below)

### Where a modal's controller lives

A modal (a `Window`, or any pop-up that opens over the page) **usually has little logic of
its own** — open it, save, maybe validate. Those methods go on the **controller of the page
or component that opens it**, and the modal is a plain file next to that page. Both the
thing that opens it (the pencil button in a table row) and the modal's own Save button
reach the same controller with `instance.getControllerByType(Ctrl)`. This is what
`src/app/pages/devices/edit-dialog.tsx` does: `openEdit` and `saveEdit` live on
`DevicesPageController`, and the dialog's Cancel just closes it with `dismiss`.

**A modal with a lot of logic of its own gets its own folder**, by the component-folder
rules above: `index.tsx`, `model.ts`, and `controller.ts` (the same file name pages use —
there is no second spelling). The question is not a method count, it is **whose logic it
is**. Around ten methods that only make sense inside the modal (loading its own lookup
lists, stepping through tabs, validating its own fields) are the modal's; a save that
writes back into the page's list is the page's, however long it is.

When a modal earns its own folder, prefer the **Promise window** shape from
[`controllers.md`](controllers.md#naming-show-vs-open-for-promise-windows): the folder
exports a `show…Window` function that opens the window with its own controller and resolves
with the result, and the opener's controller keeps one `open…Window` method that awaits it,
checks the result, and writes it into the page's store. The modal's internals then stay in
its folder, and the page only learns what came out.

```
// ❌ a two-method modal given its own folder and controller — the logic is the page's
pages/devices/
├── edit-dialog/
│   ├── index.tsx
│   ├── controller.ts     # openEdit, saveEdit — both really about the page's list
│   └── model.ts

// ✅ small modal: a plain file, its methods on the page's controller
pages/devices/
├── controller.ts         # DevicesPageController: openEdit, saveEdit
└── edit-dialog.tsx

// ✅ a modal with a dozen methods of its own: its own folder, a Promise window
components/device-wizard/
├── index.tsx             # export const showDeviceWizardWindow = (...) => Promise<…>
├── controller.ts         # the wizard's own steps, lookups, validation
└── model.ts
// and the page's controller keeps only: async openDeviceWizardWindow() { … }
```

Why: a controller per modal splits one piece of work (edit a row, save it, reload the list)
across two classes that then have to talk through the store; a modal whose logic really is
its own, left on the page's controller, buries the page's methods under the modal's.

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

