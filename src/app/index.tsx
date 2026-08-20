import {
    createFunctionalComponent,
    FirstVisibleChildLayout,
    PureContainer,
} from "cx/ui";
import { ContentPlaceholder, RedirectRoute, Route } from "cx/widgets";

import logoUrl from "../assets/logo.svg";
import { AppLayout } from "../components/app-layout";
import { Notifications } from "../components/notifications";
import { DS_PLACEHOLDER_ROWS } from "../components/notifications-dropdown";
import { SearchButton } from "../components/search-button";
import { SearchOverlay } from "../components/search-overlay";
import { AppController } from "./controller";
import { $m } from "./model";
import { ProductNav } from "./navigation";
import { appRoutes } from "./routes";
import { contentName } from "./content-names";

/**
 * The **product app surface** — the frame every real screen is drawn inside, and the
 * thing that decides which screen the address is naming.
 *
 * The frame itself is not built here: it is the DS App Layout (`components/app-layout`,
 * node `662:2918`), already merged and already carrying all three navigation states.
 * This file routes to it and fills its slots.
 *
 * ## Picking one screen
 *
 * Every `Route` is a `PureContainer` that makes itself invisible when its pattern does
 * not match `url`, so wrapping them in `FirstVisibleChildLayout` renders exactly the
 * first one that does. That is what makes the trailing `RedirectRoute` a catch-all
 * rather than a permanent redirect: it only gets a turn once every real route has
 * passed. Its pattern `~/(*path)` is an optional splat, so it covers both the bare
 * `~/` and any unrecognised address — one rule, not two.
 *
 * The redirect is a `replaceState`, not a push, so a stale link does not leave a dead
 * address sitting in the history for the back button to return to.
 *
 * ## Three spots with names on them
 *
 * The frame opens three labelled spots and fills none of them: one at the left end of
 * the top strip for the crumb trail, one below that trail inside the same card for the
 * screen's heading block, and one under the whole strip for the screen itself. What a
 * spot is and why there are three is written down once, in `./content-names.ts`.
 *
 * The heading spot is the newest (#52) and the one that says most about the shape: a
 * screen with no heading puts nothing in it and it collapses to nothing, so the seven
 * screens that predate it are untouched and look exactly as they did.
 *
 * The address table sits BESIDE the frame rather than inside it, and that is a
 * readability call, not a requirement — a screen can reach a spot from anywhere in the
 * tree. Nesting the table inside the very spot its screens fill would have the frame
 * walking through pages to find its own content, which reads as a circle even though
 * CxJS tolerates it. Outside, the arrow only points one way: the frame opens spots, the
 * table's screens fill them.
 *
 * ## What is still a placeholder
 *
 * One screen behind the addresses below is real — a single device (#52). Every other one
 * says on itself that it has not been built yet (#32–#38). Each is its own file (#45),
 * with its own crumb trail in the right shape and its own sidebar row lighting up — only
 * the content is missing.
 *
 * The sidebar is real: the product tree lives in `navigation.tsx` and lights its own row
 * from the address. One config feeds both the sidebar and the floating panel it becomes
 * when collapsed, so the tree needs no second placement. The brand corner is real too:
 * the logo is the designer's own SVG export of the DS `Logo` (`653:2080` in the aside
 * head), dropped into `assets/` and rendered at the 136×19 the DS draws it at. The bell
 * and the search button are real and are placed in the DS's own order (bell first,
 * search outermost, matching the header node's x=1168 / x=1212). The bell now opens its
 * panel too (#46); the search overlay is still #47.
 *
 * The bell's rows are the design's own placeholders, because the design has no real
 * notification in it — reproduced exactly rather than invented, and flagged to the
 * designer (`components/notifications-dropdown`).
 */
export const App = createFunctionalComponent(() => (
    <PureContainer controller={AppController}>
        <AppLayout
            collapsed={$m.$app.navCollapsed}
            panelOpen={$m.$app.navPanelOpen}
            logo={
                <img
                    src={logoUrl}
                    alt="CXOrchestrator"
                    width="136"
                    height="19"
                />
            }
            nav={<ProductNav />}
            header={
                // The design puts the crumb trail at the left of this strip and the
                // app-wide controls at the right. The trail is a spot this file opens
                // and does not fill; a screen with nothing to say up here leaves it
                // empty, and an empty one takes up no room, so the controls stay put.
                <div class="flex flex-1 items-center">
                    <ContentPlaceholder name={contentName.breadcrumb} />

                    <div class="ml-auto flex items-center gap-2">
                        {/*
                            `showIndicator` is ON so the red dot can be SEEN on a real
                            screen — asked for, and the only way to look at it outside
                            the catalog. It is not driven by anything: the app has no
                            notification data, and the panel's rows are the design's own
                            placeholders (see `components/notifications-dropdown`),
                            which is not the same as having something unread.

                            So it is a hardcoded `true`, and it has to STOP being one the
                            moment real notifications exist — a dot that is always lit
                            says "unread" forever and trains people to ignore it. Bind it
                            to the unread count then.
                        */}
                        <Notifications
                            showIndicator
                            items={DS_PLACEHOLDER_ROWS}
                            open={$m.$app.notificationsOpen}
                        />
                        {/*
                            The button OPENS the panel; it does not toggle it. Pressing
                            it while the panel is up pulls focus off the panel, and a
                            panel that closes when focus leaves it has already shut
                            itself by the time the click lands — so a toggle would find
                            the flag clear and re-open the thing the click was meant to
                            close. The App Layout's navigation chevron works around that
                            by reading the state at press time, because it is genuinely
                            a two-way toggle. This is not: it is an "open search"
                            affordance, and the panel has three ways of its own to close
                            (Escape, a click outside, its own ✕).
                        */}
                        <SearchButton
                            onClick={(_e, { store }) => {
                                store.set($m.$app.searchOpen, true);
                            }}
                        />
                    </div>
                </div>
            }
            headerContent={
                // The heading block's spot, inside the same card as the trail and
                // below it. A screen with no heading puts nothing here and the row
                // collapses to nothing — no band, no hairline (#52).
                <ContentPlaceholder name={contentName.heading} />
            }
        >
            <ContentPlaceholder name={contentName.body} />
        </AppLayout>

        {/*
            The search panel (#47). It floats over the middle of the page rather than
            hanging off the button, so it sits beside the frame rather than inside it —
            it is not part of any one screen, and it is reachable from every address
            because it is declared out here, above the address table.

            It draws nothing at all until the flag is set.
        */}
        <SearchOverlay
            open={$m.$app.searchOpen}
            query={$m.$app.searchQuery}
        />

        {/*
            The address table. It draws nothing here — whichever entry matches fills
            the frame's two spots above, and CxJS pairs them up by name while it walks
            the tree.

            No `key` on the routes — `RouteConfig` does not declare one, and none is
            needed: the table is static build-time data, so the children never reorder.
        */}
        <PureContainer layout={FirstVisibleChildLayout}>
            {appRoutes.map((route) => (
                <Route path={route.path} url={$m.url}>
                    {route.content}
                </Route>
            ))}

            <RedirectRoute
                route="~/(*path)"
                url={$m.url}
                redirect="~/dashboard"
            />
        </PureContainer>
    </PureContainer>
));
