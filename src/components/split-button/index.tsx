import { createFunctionalComponent, truthy } from "cx/ui";
import { Button, Dropdown, PrivateStore } from "cx/widgets";

import { $local, SplitButtonProps } from "./model";

/**
 * Catalog **Split Button** — the DS "Floating Button" (node `818:1865`), named
 * behaviourally: a primary-action button with an attached chevron that opens a
 * dropdown (two click targets). A floating card (`strong/background` +
 * `elevation/40`) wraps two independently-hoverable regions:
 *
 * - **Main button** — a `mod="subtle"` CxJS `Button` (its transparent→hover→
 *   active fill already matches the DS exactly). Fires `onClick`.
 * - **Chevron toggle** — an icon-only `mod="subtle"` `Button` that flips the
 *   open flag and rotates 180° when open. Opens an inline CxJS `Dropdown` whose
 *   panel holds the consumer-supplied `children` (an open content slot). The
 *   panel is a plain `<div>`, **not** a `Menu`: the DS leaves the dropdown's
 *   contents undefined, and `Menu` would impose menu semantics (role, arrow-key
 *   nav, `<li>` wrapping) on content we can't assume is a menu. A consumer who
 *   wants a keyboard-navigable menu wraps their rows in `<Menu>` themselves.
 *
 * The two regions and the dropdown overlay are real widgets (widget-first); only
 * the floating-card shell + the 1px rest-state divider are custom markup, since
 * no CxJS widget covers a split button. The open/closed state is internal: the
 * chevron + `Dropdown` live inside a `PrivateStore`, so each instance owns its
 * own `$local.menuOpen` sub-store flag — no prop, no parent model imported.
 */
export const SplitButton = createFunctionalComponent(
    ({ text, icon, children, onClick, className }: SplitButtonProps) => (
        <div class="splitbutton" className={className}>
            <div class="splitbutton_container">
                <Button
                    className="splitbutton_main"
                    mod="subtle"
                    icon={icon}
                    text={text}
                    onClick={onClick}
                />

                <div class="splitbutton_divider" />

                <div class="splitbutton_dropwrap">
                    <PrivateStore>
                        <Button
                            className="splitbutton_toggle"
                            class={{ open: truthy($local.menuOpen) }}
                            mod="subtle"
                            icon="drop-down"
                            onClick={(e, { store }) =>
                                store.toggle($local.menuOpen)
                            }
                        />

                        <Dropdown
                            visible={$local.menuOpen}
                            placement="down-left"
                            placementOrder="down-left down-right up-left up-right"
                            offset={4}
                            matchWidth
                            onResolveRelatedElement={(beaconEl) =>
                                beaconEl.closest(".splitbutton")!
                            }
                            dismissOnFocusOut
                        >
                            <div class="splitbutton_panel">{children}</div>
                        </Dropdown>
                    </PrivateStore>
                </div>
            </div>
        </div>
    ),
);
