import { createFunctionalComponent } from "cx/ui";
import { Dropdown, Icon, Menu, MenuItem } from "cx/widgets";

import { NotificationItem, NotificationsDropdownProps } from "./model";

/** What a row draws when it is not given a glyph of its own — the DS's own choice on all four rows. */
const DEFAULT_ICON = "settings";

/**
 * What the panel hangs off — the bell's own wrapper.
 *
 * cx anchors a dropdown to a "related element" it finds by walking up from the marker
 * left where the panel is declared. Left alone that walk stops at the first positioned
 * ancestor, which is rarely the control the user clicked, so the anchor is named outright.
 *
 * A constant rather than a prop. The DS calls this component "Notifications Dropdown" and
 * it has exactly one opener; a selector prop would be a knob nothing turns. When something
 * else needs to open it, that is the moment to make this settable.
 */
const ANCHOR_SELECTOR = ".notifications";

/**
 * 🛑 **What the design actually draws in this panel** — four identical rows, reproduced
 * as drawn apart from one corrected misspelling (below), inventing nothing.
 *
 * There is no notification design. The DS panel (`2452:12593`) is the generic Menu Item
 * with its factory text still in it: the same label, the same description and the same
 * settings gear four times over. Nothing says what a real notification's title, body,
 * timestamp, read/unread mark or dismiss control look like; there is no empty state and
 * no "mark all read".
 *
 * **One word is deliberately NOT what the design says.** The DS writes "Manu
 * Description" — the same misspelling of "Menu" it makes in "User Manu" — and the second
 * line here reads "Menu Description" instead. The user called it a typo to fix in the
 * app, and the repo already treats that exact slip this way everywhere else: the profile
 * row is `user-menu` / `UserMenu` in code while the DS layer is still "User Manu".
 * Nothing user-facing carries the misspelling.
 *
 * **That leaves the app knowingly disagreeing with the design file**, so it has to go
 * back to the designer rather than sit here as a silent fix — same as the sidebar's
 * "Device Templates" row (see `app/navigation.tsx`). Until the file is corrected, anyone
 * diffing this panel against Figma will find this word and must not "correct" it back.
 *
 * **Routed to the UI designer, Marko Sikirica**
 * (https://codaxy.slack.com/archives/D1NJF4TS6).
 *
 * Exported so the app shell and the catalog show the same thing, and so there is exactly
 * one place to delete when real notifications arrive. A caller with real rows passes its
 * own and never touches this.
 */
export const DS_PLACEHOLDER_ROWS: NotificationItem[] = [
    { id: "1", title: "Menu Label", description: "Menu Description" },
    { id: "2", title: "Menu Label", description: "Menu Description" },
    { id: "3", title: "Menu Label", description: "Menu Description" },
    { id: "4", title: "Menu Label", description: "Menu Description" },
];

/**
 * Catalog **Notifications Dropdown** — the Telco DS "Notifications Dropdown"
 * (`2452:12593`): the panel the header bell opens.
 *
 * ```
 * <NotificationsDropdown items={rows} open={$local.panelOpen} />
 * ```
 *
 * A cx `Dropdown` holding a cx `Menu` of two-line rows. Almost none of the DS's styling
 * is written here, because both halves were already reconciled onto their widgets
 * app-wide when earlier components landed — the translucent blurred overlay surface with
 * its `elevation/50` shadow and 16px corners on `.cxb-dropdown`, and the row's padding,
 * 10px corners, hover tint, current-row fill and teal keyboard focus ring on
 * `.cxb-menuitem`. What this file adds is the composition, the row's label-over-
 * description body, and the panel's width.
 *
 * **Hover and focus are covered without a designer flag** (P6): the node draws only the
 * resting row, but the themed `MenuItem` carries all four of the DS's own Menu Item
 * states. What IS flagged is the content — the design has no real notification in it at
 * all. That gap, and where it was routed, is written up in `model.ts`.
 *
 * ## How it closes
 *
 * Three ways, none of them hand-rolled: `closeOnEscape` for the Escape key,
 * `dismissOnFocusOut` for a click or a tab landing anywhere outside, and clicking a row.
 * All three write `false` back through the bound `open` flag, so whatever opened the
 * panel always agrees with what is on screen. The panel takes focus when it opens
 * (`focusable` + `autoFocus`), which is both the a11y behaviour and the thing that makes
 * dismiss-on-focus-out possible at all.
 *
 * ## Where it hangs
 *
 * Under the right edge of the bell, falling back up and to the left if there is no room
 * (`placementOrder`). cx finds the thing to hang off by walking up from the marker left
 * where this widget sits, which would stop at the first positioned ancestor rather than
 * the control the user clicked — so the anchor is named outright
 * (`relatedElementSelector`, the bell's own wrapper by default).
 */
export const NotificationsDropdown = createFunctionalComponent(
    ({ items, open, className }: NotificationsDropdownProps) => (
        <Dropdown
            class="notificationsdropdown"
            className={className}
            visible={open}
            placement="down-right"
            placementOrder="down-right down-left up-right up-left"
            offset={4}
            // `!`: closest() is Element|null but the prop wants Element — safe, the
            // marker is always rendered inside the anchor it is told to look for.
            onResolveRelatedElement={(beaconEl) =>
                beaconEl.closest(ANCHOR_SELECTOR)!
            }
            focusable
            autoFocus
            dismissOnFocusOut
            closeOnEscape
        >
            {/*
                No `itemPadding={false}` here, unlike the Menu showcase. Measured on the
                rendered panel: the row already comes out at the DS's own 8px with cx's
                padding class still on it, because the theme map sets `padding` on the
                item's `default` slot and that is what wins. Turning the prop off changed
                nothing, so it is not carried — it would also need an `as any`, since cx
                declares it `string` while the widget reads `string | boolean`.
            */}
            {/*
                Clicking a row closes the panel and does nothing else. There is
                deliberately no `onItemClick` to hang behaviour off: there is no
                notification design, so there is nothing a row could be said to open. The
                handler arrives with the real rows.
            */}
            <Menu class="notificationsdropdown_list">
                {items.map((item) => (
                    <MenuItem onClick={(_e, { store }) => store.set(open, false)}>
                        <div class="flex items-start gap-2">
                            <Icon
                                name={item.icon ?? DEFAULT_ICON}
                                class="w-4 h-4 shrink-0 text-global-text"
                            />
                            <div class="flex min-w-0 flex-col gap-1">
                                <span
                                    class="text-label-md text-global-text"
                                    text={item.title}
                                />
                                <span
                                    class="text-sm leading-md text-global-text-subtle"
                                    text={item.description}
                                />
                            </div>
                        </div>
                    </MenuItem>
                ))}
            </Menu>
        </Dropdown>
    ),
);
