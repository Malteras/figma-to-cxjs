import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Icon, Menu, MenuItem, PrivateStore } from "cx/widgets";

import { Section } from "../../components/section";

/**
 * Showcase entry for the DS **Menu Item** — mapped onto the CxJS `Menu` + `MenuItem`
 * nav widgets (kind: subtree, mapping-table row 69; confirmed with the user on first
 * use). The DS "Menu Item" state set (Idle / Hover / Active / Focus) reconciles onto
 * cx's shared `$cx-menu-list-item` state map (derived from `$cx-list-item`):
 *
 *   • Idle   → `default`          — transparent, radius/sm 10, DS item padding 8/8.
 *   • Hover  → `hover`            — `strong/background-hover` tint.
 *   • Active → `selected-cursor`  — the cursor/current item, `canvas/background-active`.
 *   • Focus  → `.cxb-menuitem:focus` teal ring (1px surface gap + 2px `global/text-accent`).
 *
 * See `src/theme/maps/menu.scss` (states) + `src/theme/overrides/menu.scss` (ring).
 *
 * Source of truth: the DS "Menu" page (file `YNlF4oqlgUjnRPRW7AWVZg`, node `322:64`)
 * — the `Menu Item` state set `330:1839`. Each item is a leading icon + a label
 * (`global/text`) with an optional description line (`global/text-subtle`), and an
 * optional trailing chevron. Per §7, the DS `showIcon` / `showText` / `hasDescription`
 * layer-visibility props are NOT mirrored as CxJS props — content presence is the
 * signal, so an item simply omits the icon / description it doesn't have.
 *
 * All four DS states are INTERACTION states, so they show live: hover a row for the
 * DS hover tint, and click into the menu + use ↑/↓ to move the keyboard cursor — the
 * cursor row shows the DS `canvas/background-active` fill ("Active") plus the teal
 * focus ring ("Focus").
 *
 * The leading icon is a consumer-provided SLOT (a placeholder gear in the DS, like the
 * Button's placeholder glyph — §6), so bundled cx glyphs stand in here. Menu Heading /
 * Menu Separator are shown for context; the DS Menu Tree Indicator (nested levels) is
 * a separate sub-component, deferred as a follow-up.
 *
 * Each demo block is the catalog `Section` (the heading IS the section title). The
 * `.menudemo` box inside is NOT a demo-box wrapper — see the comment on it.
 */
type MenuAction = { label: string; description: string; icon: string };

const { $local } = createModel<{
    $local: { lastAction: string };
}>();

const richItems: MenuAction[] = [
    { label: "Settings", description: "Manage your workspace preferences", icon: "search" },
    { label: "Files", description: "Browse and organise documents", icon: "file" },
    { label: "Folders", description: "Group related items together", icon: "folder" },
];

const plainItems: string[] = ["Profile", "Notifications", "Billing", "Sign out"];

export const MenuShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Menu Item</h1>
            <p class="text-sm text-global-text-subtle">
                Subtree → CxJS <code>Menu</code> + <code>MenuItem</code>. The DS Menu
                Item states (Idle, Hover, Active, Focus) reconcile onto cx's shared
                menu-item state map: hover takes the DS{" "}
                <code>strong/background-hover</code> tint, the keyboard-cursor row takes{" "}
                <code>canvas/background-active</code> ("Active") with the label staying
                black, and the focused row adds the DS teal focus ring. Hover and
                keyboard focus are interaction states, so they are shown live below.
            </p>
        </header>

        <PrivateStore>
            <Section title="Live — items with icon + description">
                <div class="flex flex-col gap-3">
                    <p class="text-sm text-global-text-subtle">
                        Hover a row for the DS hover tint. Click into the menu and use
                        ↑/↓ to move the keyboard cursor — the focused row shows the DS
                        <code> canvas/background-active</code> fill and the teal ring.
                    </p>
                    {/* NOT a demo-box wrapper: `.menudemo` is the MENU'S OWN surface.
                        The menu sits on white (light) / the elevated overlay (dark) so
                        the DS hover and active tints stay distinguishable — on the DS's
                        own off-white overlay tokens the two collapse (a token-contrast
                        gap flagged to the designer, see showcase/index.scss). A Card
                        here would overwrite that fill and hide the very states this
                        demo exists to show. */}
                    <div class="menudemo p-2 rounded-md border border-global-border max-w-xs">
                        {/* cx types `MenuProps.itemPadding` as `string`, but the `Menu` class declares
                            `itemPadding: string | boolean` and treats `false` as "no padding at all" —
                            the cast bridges cx's own mismatch. */}
                        <Menu itemPadding={false as unknown as string}>
                            {richItems.map((item) => (
                                <MenuItem
                                    onClick={(_e, { store }) => store.set($local.lastAction, item.label)}
                                >
                                    <div class="flex items-start gap-2">
                                        <Icon name={item.icon} class="w-4 h-4 shrink-0 mt-0.5 text-global-text" />
                                        <div class="flex flex-col gap-1 min-w-0">
                                            <span class="text-sm font-medium text-global-text" text={item.label} />
                                            <span class="text-sm text-global-text-subtle" text={item.description} />
                                        </div>
                                    </div>
                                </MenuItem>
                            ))}
                        </Menu>
                    </div>
                    <p class="text-sm text-global-text-subtle">
                        Last clicked: <span class="font-medium text-global-text" text={$local.lastAction} />
                    </p>
                </div>
            </Section>
        </PrivateStore>

        <PrivateStore>
            <Section title="Label-only items, with heading + separator">
                <div class="flex flex-col gap-3">
                    <p class="text-sm text-global-text-subtle">
                        An item omits the icon and description it doesn't have (§7 —
                        content presence is the signal, no <code>show*</code> flags).
                        Menu Heading and Menu Separator frame a group.
                    </p>
                    {/* `.menudemo` — the menu's own surface, not a demo box (see above). */}
                    <div class="menudemo p-2 rounded-md border border-global-border max-w-xs">
                        {/* cx types `MenuProps.itemPadding` as `string`, but the `Menu` class declares
                            `itemPadding: string | boolean` and treats `false` as "no padding at all" —
                            the cast bridges cx's own mismatch. */}
                        <Menu itemPadding={false as unknown as string}>
                            {/* DS Menu Heading (334:5726): px space/30, py space/10, semibold 13 */}
                            <div class="px-3 py-1 text-sm font-semibold text-global-text">Account</div>
                            {plainItems.slice(0, 2).map((label) => (
                                <MenuItem onClick={(_e, { store }) => store.set($local.lastAction, label)}>
                                    <span class="text-sm font-medium text-global-text" text={label} />
                                </MenuItem>
                            ))}
                            {/* DS Menu Separator (337:8898): px space/20, py space/30, 1px global/border line */}
                            <div class="px-2 py-3">
                                <div class="h-px bg-global-border" />
                            </div>
                            {plainItems.slice(2).map((label) => (
                                <MenuItem onClick={(_e, { store }) => store.set($local.lastAction, label)}>
                                    <span class="text-sm font-medium text-global-text" text={label} />
                                </MenuItem>
                            ))}
                        </Menu>
                    </div>
                    <p class="text-sm text-global-text-subtle">
                        Last clicked: <span class="font-medium text-global-text" text={$local.lastAction} />
                    </p>
                </div>
            </Section>
        </PrivateStore>
    </div>
));
