import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import {
    Button,
    Dropdown,
    Icon,
    Menu,
    MenuItem,
    PrivateStore,
} from "cx/widgets";

import { Section } from "../../components/section";

/**
 * Showcase entry for the DS **Dropdown** — mapped onto CxJS's shared `Dropdown`
 * overlay surface (`.cxb-dropdown`; kind-1 leaf → widget, names align). This is the
 * generic flyout surface every overlay widget renders into (Select, Date pickers,
 * Menu submenus, standalone popovers).
 *
 * Source of truth: the DS "Overlay" page (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `186:794`) — the `Dropdown` component `262:989`. One translucent surface:
 * `overlay/background` (#fcfcfddf) with an `elevation/50` shadow + 14px backdrop blur
 * + 1px inner highlight, radius/md 16 corners, border 0, 8px pad.
 *
 * ── SCOPE (decided with the user): GLOBAL ──────────────────────────────────────
 * The reconciliation is applied to ALL `.cxb-dropdown` (theme/maps/dropdown.scss for
 * bg + radius/md, theme/overrides/dropdown.scss for the blur), so every dropdown in
 * the catalog now shows the DS translucent surface instead of cx's opaque grey. The
 * one exception: the DS "Select Dropdown" uses radius/sm 10, so the LookupField
 * dropdown is re-scoped back to 10 (overrides/lookupfield.scss). See the §8 entry.
 *
 * cx's `Dropdown` is a positioned overlay (it anchors to a trigger via a "related
 * element"), so it's shown live via a toggle button — the panel drops under the
 * button (`onResolveRelatedElement` walks up to the demo wrapper, mirroring the
 * SplitButton). `pad` gives the DS 8px surface padding.
 */
type DropdownAction = { label: string; icon: string };

const actions: DropdownAction[] = [
    { label: "Search", icon: "search" },
    { label: "New file", icon: "file" },
    { label: "New folder", icon: "folder" },
];

const { $local } = createModel<{
    $local: { open: boolean; lastAction: string };
}>();

export const DropdownShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Dropdown</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf → CxJS <code>Dropdown</code>, the shared overlay surface.
                One translucent <code>overlay/background</code> panel with an{" "}
                <code>elevation/50</code> shadow, a 1px inner highlight, a 14px
                backdrop blur, and <code>radius/md</code> (16px) corners.
                Reconciled globally, so every catalog dropdown (Menu, Date
                pickers) now uses this surface; Select keeps its tighter{" "}
                <code>radius/sm</code> (10px). Shown live below.
            </p>
        </header>

        <PrivateStore>
            <Section title="Live — dropdown surface">
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        Toggle the button to open the menu — the panel frosts the
                        content behind it and drops under the trigger. Click a row, or
                        use ↑/↓ + Enter.
                    </p>
                    {/* `.dropdowndemo` is the anchor the Dropdown resolves its related
                        element from — positioning plumbing, not a demo-box wrapper. */}
                    <div class="dropdowndemo relative inline-block">
                        <Button
                            mod="primary"
                            text="Toggle dropdown"
                            onClick={(_e, { store }) => store.toggle($local.open)}
                        />
                        <Dropdown
                            visible={$local.open}
                            placement="down-left"
                            placementOrder="down-left down-right up-left up-right"
                            offset={4}
                            pad
                            onResolveRelatedElement={(beaconEl) =>
                                beaconEl.closest(".dropdowndemo")!
                            }
                            focusable
                            autoFocus
                            dismissOnFocusOut
                        >
                            {/* cx types `MenuProps.itemPadding` as `string`, but the `Menu` class declares
                                `itemPadding: string | boolean` and treats `false` as "no padding at all" —
                                the cast bridges cx's own mismatch. */}
                            <Menu itemPadding={false as unknown as string} class="min-w-24">
                                {actions.map((action) => (
                                    <MenuItem
                                        onClick={(_e, { store }) => {
                                            store.set(
                                                $local.lastAction,
                                                action.label,
                                            );
                                            store.set($local.open, false);
                                        }}
                                    >
                                        <div class="flex items-center gap-2">
                                            <Icon
                                                name={action.icon}
                                                class="w-4 h-4 shrink-0 text-global-text"
                                            />
                                            <span
                                                class="text-sm font-medium text-global-text"
                                                text={action.label}
                                            />
                                        </div>
                                    </MenuItem>
                                ))}
                                {/* DS Menu Separator (337:8898): px space/20, py space/30, 1px global/border */}
                                <div class="px-2 py-3">
                                    <div class="h-px bg-global-border" />
                                </div>
                                <MenuItem
                                    onClick={(_e, { store }) => {
                                        store.set($local.lastAction, "Delete");
                                        store.set($local.open, false);
                                    }}
                                >
                                    <span
                                        class="text-sm font-medium text-global-text"
                                        text="Delete"
                                    />
                                </MenuItem>
                            </Menu>
                        </Dropdown>
                    </div>
                    <p class="text-sm text-global-text-subtle">
                        Last selected:{" "}
                        <span
                            class="font-medium text-global-text"
                            text={$local.lastAction}
                        />
                    </p>
                </div>
            </Section>
        </PrivateStore>
    </div>
));
