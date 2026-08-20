import {
    createFunctionalComponent,
    expr,
    falsy,
    PureContainer,
    truthy,
} from "cx/ui";
import { Button, Dropdown } from "cx/widgets";

import { AppLayoutProps } from "./model";

/**
 * Catalog **App Layout** — the DS "App Layout" frame (`662:2918`), the application
 * shell: a flat aside on the canvas beside one elevated, rounded main pane.
 *
 * ```
 * <AppLayout collapsed={$page.navCollapsed} panelOpen={$page.navPanelOpen}
 *            logo={…} nav={…} asideFooter={…} header={…}>
 *     …page…
 * </AppLayout>
 * ```
 *
 * Structure straight from the node: the root is the `canvas` page with `space/20`
 * padding and the same gap between its two columns; `Aside` is a fixed 200px column
 * with **no fill and no border**; `Main` is the flex-1 `surface` pane, rounded on its
 * top corners only (it runs off the bottom edge) and clipping its content; `Main
 * Header` is a full-width card inside it, the same colour as the pane and separated
 * from it only by its elevation.
 *
 * ## The three navigation states
 *
 * The DS variant axis is two booleans here (see `model.ts`): `collapsed` hides the
 * aside, and `panelOpen` floats the same navigation column back out as an overlay
 * panel hanging under the header. The panel is the DS `Navigation dropdown`
 * (`833:2975`) — a **translucent** surface with the page blurred behind it, which is
 * the whole point of the state and the easiest thing to flatten by accident.
 *
 * The column inside the aside and the column inside the panel are one shared config
 * (`navColumn`), placed in both. The component already did exactly this for the brand
 * slot; a plain JSX config is not a live widget, so each placement builds its own
 * instance and there is no shared-instance hazard. The **brand slot is not in the
 * panel** — the node doesn't put it there, because while collapsed the logo is already
 * sitting up in the header row.
 *
 * `navColumn` groups its two rows in a **`PureContainer`** — the CxJS primitive for
 * "hold children, render no element of my own" (it is what `createFunctionalComponent`
 * itself uses, via `UseParentLayout`). Not a `<>…</>` fragment: `cx/jsx-dev-runtime`
 * re-exports only `jsxDEV`/`jsxsDEV`, never `Fragment`, so under Vite's dev runtime a
 * fragment has nothing to resolve and takes the module graph down with it. Not a
 * `<div>` either — both the aside and the panel are flex columns whose growing child is
 * `applayout_asidenav`, and a real wrapper would swallow that growth. `PureContainer`
 * emits no DOM, so the two rows stay direct flex children of whichever column holds them.
 *
 * The panel rides on a CxJS `Dropdown`, which brings the portal, the placement under
 * the header, close-on-Escape and close-on-click-outside. It is declared inline (not
 * opened imperatively) and carries **no `PrivateStore`**, so the caller's `nav` and
 * `asideFooter` keep reading and writing the caller's own model while floating. Its
 * whole surface — translucent `overlay/background` fill, `radius/md`, `elevation/50`
 * and the 14px backdrop blur — is already the app-wide DS reconciliation of
 * `.cxb-dropdown` (`theme/maps/dropdown.scss` + `theme/overrides/dropdown.scss`), so
 * the panel adds only its width and its internal column layout.
 *
 * ## The header toggle changes shape when collapsed
 *
 * Straight off the node, and easy to miss: `Expanded` (`662:2697`) puts a single 34px
 * `Button` in the header, but `Collapsed` (`662:2930`) and `In Dropdown` (`814:2910`)
 * both replace it with the DS **`Floating Button`** — a two-part pill, the sidebar
 * button plus a chevron half, chevron-down while the panel is shut and chevron-up
 * while it is open. The chevron is what opens the panel; the sidebar half brings the
 * aside back and clears the panel with it. Without the second half there is no way out
 * of the collapsed state once the panel is the only navigation on screen.
 *
 * The pill's chrome is written here rather than reusing `components/split-button`
 * (the catalog's build of that same DS `Floating Button`): that component owns its
 * dropdown internally, inside a `PrivateStore` and width-matched to the button, and
 * both of those are exactly what this panel must not be. Duplication is reported.
 *
 * `Main Header Content` — the DS's second header row, a `global/border` hairline above
 * a slot — is `hidden` in all three variants of THIS node, so it went unbuilt until a
 * screen needed it. The device screen does (#52), and it is now the `headerContent`
 * slot: a page's heading block belongs inside the card, not below it. Left unfilled the
 * region collapses to nothing, which is what keeps every headingless screen looking
 * exactly as it did before the row existed.
 *
 * See `model.ts` for the surface/elevation ladder this encodes, the scope decisions,
 * and the reported deviations (the header row's unbound 10px gap, the panel's unbound
 * 299px width).
 */
export const AppLayout = createFunctionalComponent(
    ({
        logo,
        nav,
        asideFooter,
        header,
        headerContent,
        collapsed,
        panelOpen,
        children,
        className,
    }: AppLayoutProps) => {
        // Was the panel open when the chevron was PRESSED? Plain bookkeeping between
        // two events on one button, deliberately not store state — see the chevron's
        // handlers below for why the press, not the click, is the honest reading.
        let pressedWhileOpen = false;

        // The sidebar's inner column — navigation over the footer row. Rendered in two
        // places: inside the aside while expanded, and inside the floating panel while
        // collapsed. See the component doc for why sharing one config is safe, and why
        // the group is a PureContainer rather than a fragment or a wrapper element.
        const navColumn = (
            <PureContainer>
                <div class="applayout_asidenav">{nav}</div>
                <div class="applayout_asidefooter">{asideFooter}</div>
            </PureContainer>
        );

        return (
            <div class="applayout" className={className}>
                <aside class="applayout_aside" visible={falsy(collapsed)}>
                    <div class="applayout_asidehead">{logo}</div>
                    {navColumn}
                </aside>

                <div class="applayout_main">
                    <div class="applayout_header">
                        <div class="applayout_headerrow">
                            <div
                                class="applayout_headerlogo"
                                visible={truthy(collapsed)}
                            >
                                {logo}
                            </div>

                            {/* Expanded — the DS's single 34px Button (662:2697). */}
                            <Button
                                mod="hollow"
                                icon="sidebar"
                                visible={falsy(collapsed)}
                                aria-label="Collapse navigation"
                                aria-expanded="true"
                                onClick={(e, { store }) => {
                                    store.set(collapsed, true);
                                }}
                            />

                            {/* Collapsed — the DS Floating Button pill (662:2930). */}
                            <div
                                class="applayout_toggle"
                                visible={truthy(collapsed)}
                            >
                                <Button
                                    mod="subtle"
                                    icon="sidebar"
                                    aria-label="Expand navigation"
                                    aria-expanded="false"
                                    onClick={(e, { store }) => {
                                        store.set(collapsed, false);
                                        store.set(panelOpen, false);
                                    }}
                                />

                                <div class="applayout_toggledivider" />

                                <Button
                                    className="applayout_togglechevron"
                                    class={{ open: panelOpen }}
                                    mod="subtle"
                                    icon="drop-down"
                                    aria-label="Show navigation"
                                    // Rendered as a STRING, not a boolean: a false
                                    // boolean drops the attribute entirely, and
                                    // "collapsible but currently shut" has to be
                                    // announced, not implied by silence.
                                    aria-expanded={expr(panelOpen, (v) =>
                                        v ? "true" : "false",
                                    )}
                                    // Pressing the button blurs the panel, and a
                                    // focus-out overlay dismisses itself right then —
                                    // which on an unhurried real press lands BEFORE
                                    // the click. A plain toggle would therefore find
                                    // the flag already cleared and re-open the panel
                                    // the press was meant to close. (Fast synthetic
                                    // clicks beat the dismissal and hide this, so it
                                    // only shows up under a human finger.) Read the
                                    // state at press time and let the click act on
                                    // that instead. Block body on purpose: cx treats
                                    // a handler returning `false` as "skip the
                                    // default", and `store.get` returns a boolean.
                                    onMouseDown={(e, instance) => {
                                        pressedWhileOpen =
                                            instance.store.get(panelOpen);
                                    }}
                                    onClick={(e, { store }) => {
                                        store.set(panelOpen, !pressedWhileOpen);
                                    }}
                                />
                            </div>

                            <div class="applayout_headerslot">{header}</div>
                        </div>

                        {/*
                            The card's second row — the DS "Main Header Content" /
                            "Main Header Slot", where a page's heading block goes.
                            Unfilled it collapses away completely (see index.scss), so a
                            screen with no heading gets no band and no hairline.
                        */}
                        <div class="applayout_headercontent">{headerContent}</div>

                        {/*
                            The floating navigation panel. Declared inside the header
                            card and anchored to it (rather than to the beacon's own
                            neighbour, which would be the toggle pill), so it hangs off
                            the full-width header exactly as the node draws it — flush
                            with the main pane's left edge. `matchWidth` is off (cx
                            defaults it on) because the DS gives the panel its own
                            width, and `constrain` bounds it to the viewport on short
                            screens, at which point the navigation region inside it
                            takes over the scrolling.

                            `visible` is the bare `panelOpen` binding and must stay
                            that way: the overlay writes `false` back through it on
                            Escape and on an outside click, which an `expr` could not
                            carry. The invariant that the panel only exists while
                            collapsed is held by the toggle instead — the collapse half
                            clears the flag.
                        */}
                        <Dropdown
                            class="applayout_panel"
                            visible={panelOpen}
                            // cx names placements by the direction the panel GROWS,
                            // so "down-right" is the one that pins its LEFT edge to
                            // the header's — the flush-left drop the node draws.
                            placement="down-right"
                            placementOrder="down-right down-left"
                            // 2 — DS `space/05`, the gap below the header card.
                            offset={2}
                            // 8 — DS `space/20`, the inset the page itself carries.
                            screenPadding={8}
                            matchWidth={false}
                            // The node's space/20 inset all round — cx leaves the
                            // dropdown surface unpadded unless asked, and
                            // `--cx-dropdown-padding` is already bound to the DS 8px.
                            pad
                            constrain
                            onResolveRelatedElement={(beaconEl) =>
                                beaconEl.closest(".applayout_header")!
                            }
                            focusable
                            autoFocus
                            closeOnEscape
                            dismissOnFocusOut
                        >
                            {navColumn}
                        </Dropdown>
                    </div>

                    <div class="applayout_content">{children}</div>
                </div>
            </div>
        );
    },
);
