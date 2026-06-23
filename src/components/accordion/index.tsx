import { createFunctionalComponent, expr, truthy } from "cx/ui";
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
 * `Closed` / `Expanded`). An independent rounded card whose header row (label +
 * chevron) is the click target; clicking toggles the collapsible body.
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
 * - **Body** is the consumer-supplied `children`, gated by `visible` so it leaves
 *   the DOM when collapsed (no stray tab stops) — matching the DS's two discrete
 *   `Closed` / `Expanded` states exactly.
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
                    expanded: truthy($local.expanded),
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
                    <span class="accordionitem_label" text={text} />
                    <Icon class="accordionitem_chevron size-4" name="drop-down" />
                </div>

                <div class="accordionitem_content" visible={$local.expanded}>
                    {children}
                </div>
            </div>
        </PrivateStore>
    ),
);
