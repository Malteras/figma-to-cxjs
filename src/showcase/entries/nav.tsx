import { createModel } from "cx/data";
import { Controller, createFunctionalComponent } from "cx/ui";
import { PrivateStore } from "cx/widgets";

import {
    Nav,
    NavGroup,
    NavItem,
    NavSeparator,
    NavTitle,
} from "../../components/nav";

/**
 * Showcase entry for the custom kind-3 **`Nav`** component family — the DS "Aside Nav"
 * section (node `41:1231` on the "Navigation" page `2:103`): `Nav Item` (`2:112`),
 * `Nav Group` (`1180:3206`), `Nav Title` (`76:101`) and `Nav Separator` (`76:87`).
 *
 * Rows are built on the cx `Link` widget, so the DS **Active** state is the genuine
 * article — the current route, resolved by cx from `href` against `url` — not a static
 * highlight. This demo drives `url` from a private store so clicking a row moves the
 * "current route" and the Active fill follows, exactly as it would against a real
 * router binding.
 *
 * All four DS Nav Item states are live: hover a row for the opaque
 * `canvas/backgorund-hover` tint, click one for the `canvas/background-active` fill,
 * and Tab through to see the DS focus ring (1px surface gap + 2px `global/text-accent`,
 * keyboard-only). Group headers share the same row styling and toggle their own private
 * `expanded` flag — groups open independently, because the DS encodes no single-open
 * behaviour.
 *
 * The leading glyph is a consumer SLOT (a placeholder compass in the DS, like the
 * Button's placeholder icon — §6), so bundled cx glyphs and registered DS glyphs stand
 * in here.
 */
const { $local } = createModel<{
    $local: {
        /** the demo's "current route" — what a real app would bind to its router */
        route: string;
    };
}>();

/**
 * Seeds the demo's private store with a starting route, so the nav opens with a row
 * already in the DS Active state instead of waiting for a first click. A controller
 * (rather than `PrivateStore data={{}}`) because `Restate` re-applies its `data` keys
 * on every parent-store version bump — a literal there would revert each click.
 */
class NavDemoController extends Controller {
    onInit() {
        this.store.init($local.route, "#/overview");
    }
}

export const NavShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Aside Nav</h1>
            <p class="text-sm text-global-text-subtle">
                Custom <code>Nav</code> family (cx ships no aside-nav widget). Rows are
                cx <code>Link</code>s, so <strong>Active</strong> means the current
                route — click a row to move it. <code>NavGroup</code> collapses its
                children behind a chevron and owns that flag privately;{" "}
                <code>NavTitle</code> and <code>NavSeparator</code> carry the section
                rhythm, which is why the container itself has no gap.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                All four states — hover, click, and Tab through
            </h2>
            <PrivateStore controller={NavDemoController}>
                <div class="w-72 p-2 rounded-md border border-global-border bg-surface-background">
                    <Nav>
                        <NavTitle text="Main" />
                        <NavItem
                            text="Overview"
                            icon="search"
                            href="#/overview"
                            url={$local.route}
                            onClick={(e, { store }) =>
                                store.set($local.route, "#/overview")
                            }
                        />
                        <NavItem
                            text="Reports"
                            icon="file"
                            href="#/reports"
                            url={$local.route}
                            onClick={(e, { store }) =>
                                store.set($local.route, "#/reports")
                            }
                        />
                        <NavItem
                            text="Schedule"
                            icon="calendar"
                            href="#/schedule"
                            url={$local.route}
                            onClick={(e, { store }) =>
                                store.set($local.route, "#/schedule")
                            }
                        />

                        <NavSeparator />

                        <NavTitle text="Network" />
                        <NavGroup text="Infrastructure" icon="server">
                            <NavItem
                                text="Routers"
                                icon="list"
                                href="#/infrastructure/routers"
                                url={$local.route}
                                onClick={(e, { store }) =>
                                    store.set($local.route, "#/infrastructure/routers")
                                }
                            />
                            <NavItem
                                text="Subnets"
                                icon="list"
                                href="#/infrastructure/subnets"
                                url={$local.route}
                                onClick={(e, { store }) =>
                                    store.set($local.route, "#/infrastructure/subnets")
                                }
                            />
                        </NavGroup>
                        <NavGroup text="Provisioning" icon="clock">
                            <NavItem
                                text="Queue"
                                icon="list"
                                href="#/provisioning/queue"
                                url={$local.route}
                                onClick={(e, { store }) =>
                                    store.set($local.route, "#/provisioning/queue")
                                }
                            />
                        </NavGroup>

                        <NavSeparator />

                        <NavItem
                            text="Settings"
                            icon="folder"
                            href="#/settings"
                            url={$local.route}
                            onClick={(e, { store }) =>
                                store.set($local.route, "#/settings")
                            }
                        />
                    </Nav>
                </div>
            </PrivateStore>
        </section>
    </div>
));
