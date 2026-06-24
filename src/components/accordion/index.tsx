import { createFunctionalComponent, expr } from "cx/ui";
import { Icon, PrivateStore } from "cx/widgets";

import { $local, AccordionItemProps, AccordionProps } from "./model";

/**
 * Catalog **Accordion** container — the DS "Accordion" (node `1244:2676`): a
 * plain vertical stack of independent {@link AccordionItem} cards (DS gap
 * `space/40` = 16px). It holds no state and imposes no single-open behaviour —
 * each item expands independently (decided with the user). The items are an open
 * `children` slot, so a consumer nests their own `AccordionItem`s.
 */
export const Accordion = createFunctionalComponent(
    ({ children, className }: AccordionProps) => (
        <div class="accordion" className={className}>
            {children}
        </div>
    ),
);

/**
 * Catalog **Accordion Item** — the DS "Accordion Item" set (`683:1642`, states
 * `Collapsed` / `Expanded` / `Hover Collapsed` / `Hover Expanded`). An
 * independent rounded card whose header row (label + chevron) is the click
 * target; clicking toggles the collapsible body. Hovering tints the whole card
 * (`strong/background-hover`) in both states — see `index.scss`.
 *
 * - **Header** is the click target covering only the title row — NOT the whole
 *   card. Per house style we don't render a raw `<button>` element (use the cx
 *   `Button` widget, or a simple `<div onClick>` when its theme would fight the
 *   layout — a full-width space-between row over the card). It's a `<div>` acting
 *   as a control: `role="button"` + `tabIndex` + `aria-expanded` + an `onKeyDown`
 *   that activates on Enter/Space, so it stays keyboard-operable. The DS marks
 *   the entire item (incl. the content) as one button, which is invalid once the
 *   body holds interactive content; the honest semantic split makes the header
 *   the control and the content a sibling region (a §6 structure-vs-semantics
 *   reconciliation).
 * - **Body** is the consumer-supplied `children`, animated open/closed (see
 *   `index.scss`) and kept out of the tab order while collapsed (no stray tab
 *   stops) — matching the DS's `Collapsed` / `Expanded` states.
 * - **Chevron** rotates 180° on expand (the DS prototype's motion is invisible to
 *   the MCP static — §6 ⚠️ — so we don't read "no rotation" from the still).
 *
 * Open/closed is internal: the card lives in a `PrivateStore`, so each instance
 * owns its own `$local.expanded` flag — no prop, no parent model imported.
 */
export const AccordionItem = createFunctionalComponent(
    ({ text, children, className }: AccordionItemProps) => (
        <PrivateStore>
            <div
                class={{
                    accordionitem: true,
                    expanded: $local.expanded,
                }}
                className={className}
            >
                <div
                    class="accordionitem_header"
                    role="button"
                    tabIndex={0}
                    aria-expanded={expr($local.expanded, (v) =>
                        v ? "true" : "false",
                    )}
                    onClick={(e, { store }) => store.toggle($local.expanded)}
                    onKeyDown={(e, { store }) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            store.toggle($local.expanded);
                        }
                    }}
                >
                    <span class="text-label-md" text={text} />
                    <Icon class="accordionitem_chevron size-4" name="drop-down" />
                </div>

                <div class="accordionitem_content">{children}</div>
            </div>
        </PrivateStore>
    ),
);

/* ───────────────────────────────────────────────────────────────────────────
 * PRESENTATION-ONLY: the Tailwind-only twin (why we DON'T build it this way)
 *
 * `AccordionTailwind` re-implements the exact same component above with **zero
 * SCSS** — every rule is a Tailwind v4 utility/variant, reusing the same model
 * (`$local`, `AccordionProps`, `AccordionItemProps`). It exists ONLY as a live,
 * side-by-side reference in the showcase. It is NOT the pattern to copy.
 *
 * It proves Tailwind v4 *can* express the lot: reactive state through the cx
 * `class` map, the chevron driven off a named group (`group/accordionitem` +
 * `group-[.expanded]/accordionitem:rotate-180`), a `focus-visible:` ring, and DS
 * motion tokens via the custom-property shorthand (`duration-(--duration-base)`).
 * Custom-property refs point AT tokens, so they're allowed — not Forbidden #2.
 *
 * We still ship the SCSS/BEM version above. Three concrete reasons (full write-up
 * in `.claude/figma-to-cxjs-mapping.md`, Accordion findings):
 *   1. **cx's `class` prop fights utility-first.** It can't take a static utility
 *      string AND a reactive toggle together, so the card collapses into the ugly
 *      `class={{ "…10 utilities…": true, expanded: $local.expanded }}` seen below.
 *      Plain React (`className={cn("…", expanded && "…")}`) wouldn't have this.
 *      This is the deciding factor.
 *   2. **Arbitrary-variant strings don't read.**
 *      `group-[.expanded]/accordionitem:rotate-180` must be mentally compiled; the
 *      SCSS `.accordionitem.expanded &_chevron { … }` reads at a glance.
 *   3. **This repo documents DS mappings.** The SCSS file's named elements +
 *      per-rule comments tie each rule to its DS node and §6 reasoning; the
 *      utility version has nowhere natural for that to live.
 *
 * The verdict is partly about **cx**, not Tailwind — utility-only would win in
 * plain React with a `cn()` helper, or for a small static/stateless leaf. Delete
 * this block (and its showcase section) once the reference is no longer useful.
 * ─────────────────────────────────────────────────────────────────────────── */

/** Presentation-only Tailwind-only Accordion container — see the block comment above. */
export const AccordionTailwind = createFunctionalComponent(
    ({ children, className }: AccordionProps) => (
        <div class="accordiontailwind flex flex-col gap-4" className={className}>
            {children}
        </div>
    ),
);

/** Presentation-only Tailwind-only Accordion Item — see the block comment above. */
export const AccordionTailwindItem = createFunctionalComponent(
    ({ text, children, className }: AccordionItemProps) => (
        <PrivateStore>
            <div
                class={{
                    "group/accordionitem border border-global-border rounded-sm p-px text-global-text transition-colors duration-(--duration-base) ease-(--easing-standard) [&.expanded]:bg-strong-background hover:bg-strong-background-hover [&.expanded:hover]:bg-strong-background-hover":
                        true,
                    expanded: $local.expanded,
                }}
                className={className}
            >
                <div
                    class="flex items-center justify-between w-full p-2 cursor-pointer focus-visible:outline-none focus-visible:rounded-sm focus-visible:shadow-(--cx-theme-focus-box-shadow)"
                    role="button"
                    tabIndex={0}
                    aria-expanded={expr($local.expanded, (v) =>
                        v ? "true" : "false",
                    )}
                    onClick={(e, { store }) => store.toggle($local.expanded)}
                    onKeyDown={(e, { store }) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            store.toggle($local.expanded);
                        }
                    }}
                >
                    <span class="text-label-md" text={text} />
                    <Icon
                        class="size-4 shrink-0 transition-transform duration-(--duration-base) ease-(--easing-standard) group-[.expanded]/accordionitem:rotate-180"
                        name="drop-down"
                    />
                </div>

                <div class="grid grid-rows-[0fr] group-[.expanded]/accordionitem:grid-rows-[1fr] transition-[grid-template-rows] duration-(--duration-base) ease-(--easing-standard)">
                    <div class="overflow-hidden invisible group-[.expanded]/accordionitem:visible transition-[visibility] duration-(--duration-base) ease-(--easing-standard)">
                        <div class="px-2 pb-2 text-sm leading-sm">{children}</div>
                    </div>
                </div>
            </div>
        </PrivateStore>
    ),
);
