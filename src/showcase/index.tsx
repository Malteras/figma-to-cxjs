import { createFunctionalComponent, equal, expr } from "cx/ui";
import { Button } from "cx/widgets";

import { Nav, NavGroup, NavItem, NavTitle } from "../components/nav";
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
 * The catalog eats its own dog food: the nav is the DS **Aside Nav** family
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

export const Showcase = createFunctionalComponent(() => (
    <div class="flex h-screen overflow-hidden bg-canvas-background text-global-text font-base">
        <aside class="flex flex-col w-64 shrink-0 border-r border-global-border bg-surface-background overflow-y-auto">
            <div class="flex items-center justify-between px-5 py-4 border-b border-global-border">
                <span class="text-sm font-semibold">Telco DS Catalog</span>
            </div>

            <Nav className="flex-1 p-2">
                {showcaseNavSections.map((section) => (
                    <div key={section.section} class="flex flex-col">
                        <NavTitle text={section.section} />
                        {section.nodes.map((node) =>
                            node.kind === "group" ? (
                                <NavGroup
                                    text={node.label}
                                    icon="folder"
                                    expanded={
                                        $page.expandedGroups[node.label]
                                    }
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

            <div class="p-3 border-t border-global-border">
                <Button
                    mod="hollow"
                    text={expr($page.theme, (theme) =>
                        theme === "dark" ? "☀ Light mode" : "🌙 Dark mode",
                    )}
                    onClick={(e, { store }) => {
                        let theme =
                            store.get($page.theme) === "dark" ? "light" : "dark";
                        store.set($page.theme, theme);
                        document.documentElement.dataset.theme = theme;
                    }}
                />
            </div>
        </aside>

        <main class="flex-1 overflow-y-auto p-10">
            {showcaseEntries.map((entry) => {
                const Entry = entry.component;
                return (
                    <Entry
                        key={entry.id}
                        visible={equal($page.active, entry.id)}
                    />
                );
            })}
        </main>
    </div>
));
