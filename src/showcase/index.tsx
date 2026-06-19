import { createFunctionalComponent, equal, expr } from "cx/ui";
import { Button } from "cx/widgets";

import { $page } from "./model";
import { showcaseEntries, showcaseNavGroups } from "./registry";

/**
 * Component-catalog shell: a tree nav on the left selects a DS component, the
 * content area on the right shows that component's showcase entry. Selection is
 * store-driven (`$page.active`) — every entry stays mounted but visible-gated,
 * so only the active one explores (CxJS skips invisible subtrees).
 *
 * The nav is built from the static `showcaseNavGroups` (build-time data, plain
 * `.map`); only the active highlight and the content `visible` are reactive.
 */
export const Showcase = createFunctionalComponent(() => (
    <div class="flex h-screen overflow-hidden bg-canvas-background text-global-text font-base">
        <aside class="flex flex-col w-64 shrink-0 border-r border-global-border bg-surface-background overflow-y-auto">
            <div class="flex items-center justify-between px-5 py-4 border-b border-global-border">
                <span class="text-sm font-semibold">Telco DS Catalog</span>
            </div>

            <nav class="flex-1 p-2">
                {showcaseNavGroups.map((group) => (
                    <div key={group.group} class="flex flex-col">
                        <div class="showcase_groupheading" text={group.group} />
                        {group.items.map((entry) => (
                            <div
                                key={entry.id}
                                className="showcase_navitem"
                                class={{ active: equal($page.active, entry.id) }}
                                text={entry.label}
                                onClick={(e, { store }) =>
                                    store.set($page.active, entry.id)
                                }
                            />
                        ))}
                    </div>
                ))}
            </nav>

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
