import { createFunctionalComponent, falsy, truthy } from "cx/ui";
import { Button } from "cx/widgets";

import { AppLayoutProps } from "./model";

/**
 * Catalog **App Layout** — the DS "App Layout" frame (`662:2918`), the application
 * shell: a flat aside on the canvas beside one elevated, rounded main pane.
 *
 * ```
 * <AppLayout collapsed={$page.navCollapsed} logo={…} nav={…} asideFooter={…} header={…}>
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
 * The sidebar toggle is the DS `Button` (`662:2697`) — a real cx `Button` on the
 * `hollow` mod, which is the reconciled DS "Subtle" styling: no fill, no border, no
 * shadow. Its hover and focus therefore come from the themed widget rather than being
 * re-specified here (P6 mandatory states satisfied by the widget; the node itself only
 * shows the resting state).
 *
 * `Main Header Content` — the DS's optional second header row, a `global/border`
 * hairline above a slot — is `hidden` in all three variants of the node, so it is not
 * rendered. The single `header` slot is the visible row.
 *
 * See `model.ts` for the surface/elevation ladder this encodes, the scope decisions,
 * and the one reported deviation (the header row's unbound 10px gap).
 */
export const AppLayout = createFunctionalComponent(
    ({
        logo,
        nav,
        asideFooter,
        header,
        collapsed,
        children,
        className,
    }: AppLayoutProps) => (
        <div class="applayout" className={className}>
            <aside class="applayout_aside" visible={falsy(collapsed)}>
                <div class="applayout_asidehead">{logo}</div>
                <div class="applayout_asidenav">{nav}</div>
                <div class="applayout_asidefooter">{asideFooter}</div>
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

                        <Button
                            mod="hollow"
                            icon="sidebar"
                            aria-label="Toggle navigation"
                            aria-expanded={falsy(collapsed)}
                            onClick={(e, { store }) => {
                                store.toggle(collapsed);
                            }}
                        />

                        <div class="applayout_headerslot">{header}</div>
                    </div>
                </div>

                <div class="applayout_content">{children}</div>
            </div>
        </div>
    ),
);
