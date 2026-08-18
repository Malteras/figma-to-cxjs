import { computable, createFunctionalComponent, History, Repeater } from "cx/ui";
import { Button } from "cx/widgets";

import { BreadcrumbsProps } from "./model";
import { buildRecords } from "./util";

/**
 * Catalog **Breadcrumbs** — the Telco DS "Breadcrumb" family (node `1937:3966`).
 * Kind-3: no cx widget covers a breadcrumb trail (cx `Nav` is a menu builder), so
 * the whole thing is composed here — a `<nav>` with an optional leading back button
 * and an ordered list of link items separated by the DS `/` glyph.
 *
 * - **Back button** — shown when `onBack` OR `activeIndex` is supplied (§7: a
 *   behaviour prop's presence is the signal, replacing the DS `showBackButton`
 *   toggle). It is a cx `Button` widget (DS-themed globally, so hover/focus/active
 *   come for free): the default variant wraps a `mod="subtle"` button in the DS
 *   floating card (`strong/background` + `elevation/40`); `mod="inner"` uses a plain
 *   `mod="hollow"` ghost button (the DS "Back Button" binds `cx-button/*` tokens — it
 *   *is* a cx button, no card). It steps `activeIndex` up one level (live mode) and
 *   fires `onBack`.
 * - **Trail** — a `Repeater` over `buildRecords`. In *live* mode the records are a
 *   `computable` over the bound `activeIndex` (the trail slices/rebuilds as the index
 *   changes, and clicking a crumb writes its index — navigate up); in *static* mode
 *   they're a plain built array and links navigate via `href` — an app address (`~/…`)
 *   moves inside the app instead of reloading it. `items` itself may also
 *   be reactive (an accessor chain or a `computable`) rather than a fixed array — then
 *   the records are a `computable` over it, so the WHOLE trail can change as the app
 *   navigates. That is the app-shell case: a header crumb derived from the current
 *   page. Each record renders a
 *   leading separator (hidden on the first item via `visible`) plus a label that is
 *   an `<a>` for every item except the current page — a non-link `<span
 *   aria-current="page">`. The optional `title` prefix renders as `{title} -` in
 *   regular weight before the medium-weight label (DS "Title -").
 */
export const Breadcrumbs = createFunctionalComponent(
    ({ items, activeIndex, onBack, mod, className }: BreadcrumbsProps) => {
        const inner = mod === "inner";
        // `items` is either a build-time array or a reactive source of one (accessor
        // chain / computable). Keeping the array in its own const is what lets the
        // static path stay a plain build-time value instead of a needless selector.
        const staticItems = Array.isArray(items) ? items : null;
        const itemsSource = Array.isArray(items) ? null : items;
        // `activeIndex`/`onBack`/`mod` are STATIC props (not store state), so these
        // build-time booleans/ternaries are correct — NOT the reactive
        // `{accessorChain && <jsx>}` pitfall (accessor chains are always-truthy proxy
        // objects; these are plain JS presence checks on the props themselves).
        const live = !!activeIndex;
        const showBack = live || !!onBack;

        // Back = navigate up one level (live) + fire the optional handler.
        const onBackClick = (e: any, instance: any) => {
            if (activeIndex) {
                const { store } = instance;
                const cur = store.get(activeIndex);
                // An unset index reads as the deepest crumb — knowable only for a
                // build-time array; with a reactive trail there is nothing to step
                // back from until the index has been written once.
                const i =
                    typeof cur === "number"
                        ? cur
                        : staticItems
                          ? staticItems.length - 1
                          : -1;
                if (i > 0) store.set(activeIndex, i - 1);
            }
            if (onBack) onBack(e, instance);
        };

        const backButton = showBack ? (
            inner ? (
                <Button
                    mod="hollow"
                    icon="arrow-left"
                    onClick={onBackClick}
                    aria-label="Back"
                />
            ) : (
                <div class="breadcrumbs_backcard">
                    <Button
                        mod="subtle"
                        icon="arrow-left"
                        onClick={onBackClick}
                        aria-label="Back"
                    />
                </div>
            )
        ) : null;

        // Live: navigate to the clicked crumb (write its index).
        //
        // Static: the anchor's own href does the work, EXCEPT for an app address
        // (`~/…`), which has to move inside the app rather than reload it. The anchor
        // keeps the real resolved path either way — that is what makes hover preview,
        // copy-link and open-in-new-tab behave — so only a plain left click is taken
        // over. Any modifier, or a click that is not the primary button, is left to
        // the browser.
        const onItemClick = live
            ? (e: any, { store }: any) => {
                  e.preventDefault();
                  store.set(activeIndex, store.get("$item.index"));
              }
            : (e: any, { store }: any) => {
                  const href = store.get("$item.href");
                  if (!href || href.indexOf("~/") !== 0) return;
                  if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
                      return;
                  e.preventDefault();
                  History.pushState({}, null, href);
              };

        return (
            <nav
                class={{ breadcrumbs: true, inner }}
                aria-label="Breadcrumb"
                className={className}
            >
                {backButton}

                <ol class="breadcrumbs_list">
                    <Repeater
                        records={
                            staticItems
                                ? activeIndex
                                    ? computable(activeIndex, (i) =>
                                          buildRecords(staticItems, i ?? null),
                                      )
                                    : buildRecords(staticItems)
                                : activeIndex
                                  ? computable(
                                        itemsSource!,
                                        activeIndex,
                                        (list, i) =>
                                            buildRecords(list ?? [], i ?? null),
                                    )
                                  : computable(itemsSource!, (list) =>
                                        buildRecords(list ?? []),
                                    )
                        }
                        recordAlias="$item"
                        keyField="id"
                    >
                        <li class="breadcrumbs_item">
                            {/* DS `/` separator — a literal slash (NOT a library icon;
                                the DS has no `/` divider glyph), decorative, hidden on
                                the first item. */}
                            <span
                                class="breadcrumbs_separator"
                                aria-hidden="true"
                                text="/"
                                visible={{ bind: "$item.showSeparator" }}
                            />

                            {/* Current page — non-link, stronger (dark) text. */}
                            <span
                                class="breadcrumbs_label breadcrumbs_current"
                                aria-current="page"
                                visible={{ bind: "$item.active" }}
                            >
                                <span
                                    class="breadcrumbs_prefix"
                                    text={{ tpl: "{$item.title} -" }}
                                    visible={{ expr: "!!{$item.title}" }}
                                />
                                <span text={{ bind: "$item.text" }} />
                            </span>

                            {/* Other items — link (idle grey → hover accent/pill). */}
                            <a
                                class="breadcrumbs_label breadcrumbs_link"
                                href={{ bind: "$item.resolvedHref" }}
                                onClick={onItemClick}
                                visible={{ expr: "!{$item.active}" }}
                            >
                                <span
                                    class="breadcrumbs_prefix"
                                    text={{ tpl: "{$item.title} -" }}
                                    visible={{ expr: "!!{$item.title}" }}
                                />
                                <span text={{ bind: "$item.text" }} />
                            </a>
                        </li>
                    </Repeater>
                </ol>
            </nav>
        );
    },
);
