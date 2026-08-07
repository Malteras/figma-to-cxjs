import { AccessorChain } from "cx/data";
import { ChildNode, createFunctionalComponent, expr } from "cx/ui";
import { Button, PrivateStore } from "cx/widgets";

import { $local, PanelHeaderProps } from "./model";

/**
 * Catalog **Panel Header** — the Telco DS "Panel Header" set (page "Page Header"
 * `1883:3867`, set `1878:3849`). The title block that sits at the top of a page or
 * panel: a big heading, an optional collapse button, an open slot filling the rest of
 * that row, a small grey subtitle under it, and an open content block below.
 *
 * ```
 * <PanelHeader title="Customers" subtitle="1 248 active" collapsible
 *              titleSlot={<Button text="New" mod="primary" />}>
 *     …content…
 * </PanelHeader>
 * ```
 *
 * Straight from the node: no fill, no border, no shadow — it inherits whatever surface
 * it is dropped on — with 8px of left padding on the root, a 4px-gap centered heading
 * row, and the subtitle sitting directly under that row with no gap. Collapsing hides
 * the **subtitle and the content** only; the heading row and its button stay put, and
 * the chevron swaps from up (⌃, "collapse me") to down (⌄, "expand me") — both DS
 * glyphs, registered in `src/icons/`.
 *
 * The button is a real cx `Button` on `mod="hollow"` — the reconciled DS "Subtle"
 * styling (no fill, no border, no shadow) — so its hover and focus ring come from the
 * themed widget rather than being re-specified here. That satisfies the mandatory
 * default/hover/focus states even though the node shows only resting states; the
 * heading text itself is not a click target (the DS marks only the button as a
 * control), so nothing else needs a state.
 *
 * Collapse is internal (§7) and driven by a reactive **`class` map + CSS**, not by
 * `visible`: the subtitle and content stay mounted so their open/close can animate
 * (the DS prototype's motion is invisible to the MCP — §6 ⚠️ — so we use the same
 * duration/easing tokens the Accordion and Section use), and `visibility: hidden`
 * keeps the collapsed content out of the tab order and the a11y tree.
 *
 * ## Put it in a Section's header (the usage to reach for)
 *
 * ```
 * <Section header={<PanelHeader title="Customers" collapsible collapsed={$page.folded} />}
 *          bodyCollapsed={$page.folded}>
 *     …the page…
 * </Section>
 * ```
 *
 * A page heading belongs IN the panel's header, and the chevron then folds the whole
 * panel. That takes one shared flag, which is what the optional `collapsed` binding is
 * for: pass it and the header is controlled, so the Section body can fold with it (see
 * `components/section/model.ts` → `header` + `bodyCollapsed`).
 *
 * Used standalone — the way the DS's own example frame draws it, straight onto a bare
 * pane — omit `collapsed` and the flag stays private: the chevron then folds only this
 * header's own subtitle and content block, and nothing outside it. Both forms are
 * supported; the composed one is the default choice here.
 *
 * ⚠️ The `PrivateStore` is created **only when `collapsible`** and uncontrolled, and that is
 * load-bearing, not an optimisation — the same hazard the catalog `Section` documents.
 * `PrivateStore` (cx `Restate`) builds a fully ISOLATED store and this component
 * passes nothing through its `data` prop, so anything mounted inside one is cut off
 * from the surrounding model: content binding `$page.selectedId` would silently read
 * and write a private copy. A non-collapsible header has no flag to keep, so it renders
 * WITHOUT a sub-store — which is what lets consumers put store-bound content (a bound
 * Grid, a live Tabbar) in the slots at all.
 *
 * The heading renders as `<h2>`: a panel header sits inside a page that already owns
 * its `<h1>` (in this app, the catalog shell's), so `<h2>` keeps the document outline
 * honest without the component having to know its nesting depth.
 */
export const PanelHeader = createFunctionalComponent(
    ({
        title,
        subtitle,
        titleSlot,
        children,
        collapsible = false,
        collapsed,
        className,
    }: PanelHeaderProps) => {
        // The heading row + the two collapsible blocks under it. A FACTORY, not a
        // shared element: the two returns below each build their own instance (a reused
        // cx config object in two tree positions would alias one instance across both).
        // The title / subtitle layers are dropped when their text is absent rather than
        // hidden by a flag (§7): these are build-time props, not store bindings, so a
        // plain ternary is the right test here — not the forbidden reactive `&&` form.
        const renderBody = (toggle: ChildNode | null) => [
            <div class="panelheader_head">
                {title ? (
                    <h2 class="panelheader_title text-title-md" text={title} />
                ) : null}
                {toggle}
                <div class="panelheader_titleslot">{titleSlot}</div>
            </div>,

            subtitle ? (
                <div class="panelheader_subtitle text-label-md" text={subtitle} />
            ) : null,

            <div class="panelheader_content">{children}</div>,
        ];

        // Plain (non-collapsible) header — NO PrivateStore, so store-bound content in
        // the slots keeps talking to the surrounding model (see the note above). There
        // is no collapse flag to hold, so the root class is static and no button renders.
        if (!collapsible) {
            return (
                <div class="panelheader" className={className}>
                    {renderBody(null)}
                </div>
            );
        }

        // The collapsible header, built against whichever flag owns the state. A FACTORY
        // for the same reason as `renderBody` — the two returns below each need their own
        // instance. `expr(...)` stays inline on every prop (hoisting it into a variable
        // would break reactivity).
        const renderCollapsible = (flag: AccessorChain<boolean>) => (
            <div
                class={{ panelheader: true, collapsed: flag }}
                className={className}
            >
                {renderBody(
                    <Button
                        class="panelheader_toggle"
                        mod="hollow"
                        icon={expr(flag, (v) =>
                            v ? "chevron-down" : "chevron-up",
                        )}
                        aria-expanded={expr(flag, (v) => (v ? "false" : "true"))}
                        aria-label="Toggle header details"
                        onClick={(_e, { store }) => store.toggle(flag)}
                    />,
                )}
            </div>
        );

        // CONTROLLED — the caller passed a binding, so the flag is theirs and a sibling
        // (a `Section` body) can fold from the same chevron. No `PrivateStore`: one would
        // isolate the flag from the caller who owns it, and cut the slots off besides.
        //
        // This tests whether the PROP WAS PASSED, at build time — not what the flag holds.
        // (An accessor chain is a proxy and always truthy, which is exactly what makes it
        // a usable presence check here and a trap anywhere you meant to read the value.)
        if (collapsed) {
            return renderCollapsible(collapsed);
        }

        // UNCONTROLLED (the DS default) — the chevron controls this header's own subtitle
        // + content and nothing outside it, so the flag stays private per instance.
        return <PrivateStore>{renderCollapsible($local.collapsed)}</PrivateStore>;
    },
);
