import {
    computable,
    createFunctionalComponent,
    equal,
    expr,
    PureContainer,
} from "cx/ui";

import { AppLayout } from "../components/app-layout";
import { Breadcrumbs } from "../components/breadcrumbs";
import { BreadcrumbItem } from "../components/breadcrumbs/model";
import { Nav, NavGroup, NavItem, NavTitle } from "../components/nav";
import { Notifications } from "../components/notifications";
import { SearchButton } from "../components/search-button";
import { UserMenu } from "../components/user-menu";
import { ShowcaseController } from "./controller";
import { $page } from "./model";
import {
    ShowcaseEntry,
    showcaseEntries,
    showcaseNavSections,
} from "./registry";

/**
 * Component-catalog shell: an aside nav on the left selects a DS component, the
 * content area on the right shows that component's showcase entry. Selection is
 * store-driven (`$page.active`) — every entry stays mounted but visible-gated,
 * so only the active one explores (CxJS skips invisible subtrees).
 *
 * The catalog eats its own dog food twice over: the shell itself is the DS **App
 * Layout** (`components/app-layout`) — canvas page, unfilled aside, elevated rounded
 * main pane — with the catalog's own pieces dropped into its slots. The brand corner
 * takes a title instead of a product wordmark, and the aside footer takes the DS's own
 * profile row (`components/user-menu`), wired to the catalog's light/dark flip — which
 * is what that row opens a menu for in the DS. Both are slots precisely so the layout
 * does not have to know.
 *
 * The nav is the DS **Aside Nav** family
 * (`components/nav`) rather than bespoke shell CSS. "Components" / "Proposals"
 * are `NavTitle` headers, each DS page with several entries is a collapsible
 * `NavGroup`, and single-entry pages stay loose rows — the tree the registry
 * builds in `showcaseNavSections`. Only groups carry a glyph — DS `folder`, since a
 * group IS one DS page; leaf rows reserve the slot without filling it, so every
 * label shares one text column (the DS App Layout aside does the same). The
 * groups are the CONTROLLED variant
 * (`expanded` bound to `$page.expandedGroups`) because an uncontrolled one would
 * isolate its rows in a `PrivateStore`, cutting them off from `$page.active`.
 *
 * The nav structure itself is static build-time data (plain `.map`); only the
 * active highlight and the content `visible` are reactive.
 */

/**
 * One catalog row — shared by the loose rows and the rows inside a group.
 *
 * `active` is passed explicitly rather than derived from `href`/`url`: the
 * selection is store state, not a route, and `Link.isActive` prefers an explicit
 * `active` over its own url matching. `href` is still set — it is what makes the
 * row a real focusable anchor (Tab + Enter, and the DS focus ring), and it keeps
 * the hash in step with the selection. The handler uses a block body so its
 * return value can't reach cx: `Link.handleClick` treats an `onClick` returning
 * `false` as "cancel navigation", and `store.set` returns a did-it-change flag.
 */
const navItem = (entry: ShowcaseEntry) => (
    <NavItem
        text={entry.label}
        href={`#/${entry.id}`}
        active={equal($page.active, entry.id)}
        onClick={(e, { store }) => {
            store.set($page.active, entry.id);
        }}
    />
);

/**
 * The header trail for a catalog entry, in the shape the DS prototype uses
 * (`1928:3149`): one crumb, whose regular-weight `Title -` prefix is the folder the
 * row sits in and whose bold half is the page itself — "Resource modeling - Device
 * Templates" in the prototype, "Form Elements - Input Field" here. There is no
 * separate crumb per level and no back button: the header node hides the breadcrumb's
 * own floating button, because the sidebar toggle beside it already owns that corner.
 *
 * Loose nav rows sit in no folder, so they carry only their own label. The section
 * header above them ("Components") is deliberately not in the trail — the DS prototype
 * leaves its section titles out too.
 */
const headerTrail = (id: string): BreadcrumbItem[] => {
    for (const section of showcaseNavSections) {
        for (const node of section.nodes) {
            if (node.kind === "group") {
                const entry = node.items.find((e) => e.id === id);
                if (entry) return [{ text: entry.label, title: node.label }];
            } else if (node.entry.id === id) {
                return [{ text: node.entry.label }];
            }
        }
    }
    return [];
};

const ShowcaseShell = createFunctionalComponent(() => (
    <AppLayout
        collapsed={$page.navCollapsed}
        panelOpen={$page.navPanelOpen}
        logo={<span class="text-sm font-semibold">Telco DS Catalog</span>}
        nav={
            <Nav className="p-2">
                {showcaseNavSections.map((section) => (
                    <div key={section.section} class="flex flex-col">
                        <NavTitle text={section.section} />
                        {section.nodes.map((node) =>
                            node.kind === "group" ? (
                                <NavGroup
                                    text={node.label}
                                    icon="folder"
                                    expanded={$page.expandedGroups[node.label]}
                                >
                                    {node.items.map(navItem)}
                                </NavGroup>
                            ) : (
                                navItem(node.entry)
                            ),
                        )}
                    </div>
                ))}
            </Nav>
        }
        header={
            // The DS puts Breadcrumbs on the left of this strip and the app-wide
            // controls on the right. The trail names the page the nav is currently on,
            // so it is derived from the same `active` the nav highlight reads — click a
            // row and the header renames itself, which is exactly what the prototype
            // does. The controls sit together against the right edge (`ml-auto`), in
            // the DS's own order — the header node puts Notifications at x=1168 and
            // Spotlight at x=1212, so the bell comes first and the search button sits
            // outermost.
            //
            // The two halves share one wrapping row rather than a JSX fragment:
            // CxJS only exports `Fragment` from its production JSX runtime, so
            // `<>…</>` fails to resolve under Vite's dev runtime. The wrapper
            // grows to fill the slot so `ml-auto` still reaches the right edge.
            <div class="flex flex-1 items-center">
                <Breadcrumbs items={computable($page.active, headerTrail)} />
                <div class="ml-auto flex items-center gap-2">
                    <Notifications showIndicator />
                    <SearchButton />
                </div>
            </div>
        }
        asideFooter={
            // The DS puts its profile row here and nothing else, and in the DS pressing
            // that row opens a dropdown holding "Light Theme" / "Dark Theme". The row
            // itself only reports the press, so the catalog wires it straight to the
            // light/dark flip — the dropdown is a separate DS component and a separate
            // ticket. The second line doubles as the mode readout, so nothing is lost by
            // dropping the old toggle button.
            <div class="px-2">
                <UserMenu
                    initials="C"
                    title="Catalog"
                    name={expr($page.theme, (theme) =>
                        theme === "dark" ? "Dark theme" : "Light theme",
                    )}
                    onClick={(e, { store }) => {
                        let theme =
                            store.get($page.theme) === "dark" ? "light" : "dark";
                        store.set($page.theme, theme);
                        document.documentElement.dataset.theme = theme;
                    }}
                />
            </div>
        }
    >
        <div class="p-10">
            {showcaseEntries.map((entry) => {
                const Entry = entry.component;
                return (
                    <Entry
                        key={entry.id}
                        visible={equal($page.active, entry.id)}
                    />
                );
            })}
        </div>
    </AppLayout>
));

/**
 * The catalog, with its starting state seeded before the shell reads any of it.
 *
 * The controller sits on a wrapper rather than on the shell itself so it runs FIRST —
 * the shell reads `$page.navCollapsed` and `$page.expandedGroups` as it renders, and a
 * controller placed inside would seed them a beat too late and flash the wrong sidebar.
 * A wrapper also keeps the shell's markup untouched; `PureContainer` emits no element,
 * so nothing about the rendered page changes.
 */
export const Showcase = createFunctionalComponent(() => (
    <PureContainer controller={ShowcaseController}>
        <ShowcaseShell />
    </PureContainer>
));
