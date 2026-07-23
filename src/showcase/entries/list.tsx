import { createModel } from "cx/data";
import { createFunctionalComponent, PropertySelection } from "cx/ui";
import { List, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **List** — mapped onto the CxJS `List` widget (kind:
 * subtree, per the mapping table "List rows → List"). The DS "List Item" state set
 * (Idle / Hover / Active / Focus) maps onto cx's shared `$cx-list-item` state map —
 * the same base the Calendar day + MonthPicker cell maps derive from — reconciled to
 * the DS tints (`strong/background-hover` on hover, `strong/background-active` on
 * select) + the teal focus ring in `src/theme/maps/list.scss`.
 *
 * Source of truth: the DS "List" master (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `342:1447`, page "List") — container `416:1231` + the List Item state set
 * `416:1496`. Each item is a title (`global/text`) with an optional description
 * (`global/text-subtle`). All four states are INTERACTION states, so they are
 * demonstrated in a live focusable single-select list: hover a row for the DS hover
 * tint, click to select (the DS "Active" fill), and use the arrow keys while the list
 * is focused to move the keyboard cursor (the DS "Focus" teal ring).
 */
type Item = { id: number; name: string; description: string };

const { $page } = createModel<{
    $page: {
        selectedId: number;
        selectedDescId: number;
    };
}>();

const items: Item[] = [
    { id: 1, name: "Item 1", description: "Description for item 1" },
    { id: 2, name: "Item 2", description: "Description for item 2" },
    { id: 3, name: "Item 3", description: "Description for item 3" },
    { id: 4, name: "Item 4", description: "Description for item 4" },
];

export const ListShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">List</h1>
            <p class="text-sm text-global-text-subtle">
                Subtree → CxJS <code>List</code>. The DS List Item states (Idle,
                Hover, Active, Focus) reconcile onto cx's shared list-item state map:
                hover takes the DS <code>strong/background-hover</code> tint, a
                selected row takes <code>strong/background-active</code> with the title
                staying black, and the keyboard-focused row shows the DS teal focus
                ring. Selection, hover, and keyboard focus are all interaction states,
                so they are shown live below.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live (single-select)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Click a row to select it (DS "Active" fill). Click into the list and
                use ↑/↓ to move the keyboard cursor — the focused row shows the DS teal
                ring ("Focus"). Hovering any row shows the DS hover tint.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background max-w-xs">
                <PrivateStore>
                    <List
                        records={items}
                        recordAlias="$item"
                        itemPad
                        focusable
                        emptyText="No items"
                        selection={{
                            type: PropertySelection,
                            bind: $page.selectedId,
                            keyField: "id",
                        }}
                    >
                        <div text={{ bind: "$item.name" }} />
                    </List>
                </PrivateStore>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                With descriptions
            </h2>
            <p class="text-sm text-global-text-subtle">
                The DS List Item supports an optional description line (
                <code>global/text-subtle</code>) beneath the title.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background max-w-xs">
                <PrivateStore>
                    <List
                        records={items}
                        recordAlias="$item"
                        itemPad
                        focusable
                        emptyText="No items"
                        selection={{
                            type: PropertySelection,
                            bind: $page.selectedDescId,
                            keyField: "id",
                        }}
                    >
                        <div class="flex flex-col">
                            <span text={{ bind: "$item.name" }} />
                            <span
                                class="text-sm text-global-text-subtle"
                                text={{ bind: "$item.description" }}
                            />
                        </div>
                    </List>
                </PrivateStore>
            </div>
        </section>
    </div>
));
