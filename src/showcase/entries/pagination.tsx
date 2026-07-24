import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";

import { Pagination } from "../../components/pagination";

/**
 * Showcase entry for the Telco DS **Pagination** (node `675:1416`, page
 * "Pagination"). Mapped as a custom kind-3 component (NOT the cx `Pagination`
 * widget — it can't produce the DS first…last ellipsis; see
 * `components/pagination/model.ts`).
 *
 * Everything the DS shows is interaction state, so the pagers are LIVE: `page` is
 * bound to a store slot and written on click / arrow. `pageCount` is passed as a
 * literal. An unset page reads as 1, so each pager starts on its first page (prev
 * `«` disabled, right-side ellipsis) until you click.
 *
 * - **12 pages** — the full behaviour: current-page fill, first…last ellipsis
 *   truncation, teal keyboard-focus ring, and the prev/next arrows disabling at the
 *   ends (DS `strong/background-alt` fill on the disabled arrow).
 * - **3 pages** — short range, no ellipsis: all pages always shown.
 */
const { $page } = createModel<{
    $page: {
        manyPage: number;
        fewPage: number;
    };
}>();

export const PaginationShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Pagination</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (not the cx <code>Pagination</code> widget,
                which renders a joined sliding window with no ellipsis). A row
                of separate rounded buttons — prev <code>«</code>, page numbers
                truncated first…last with a <code>…</code>, next <code>»</code>.
                The current page takes the <code>strong/background-active</code>{" "}
                fill; the boundary arrow disables with the{" "}
                <code>strong/background-alt</code> fill; the keyboard-focused
                button shows the DS teal ring.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                12 pages — ellipsis truncation
            </h2>
            <p class="text-sm text-global-text-subtle">
                Click a page or the arrows; tab in and use ↑/↓ or Enter to move.
                Near the start it reads <code>1 2 3 … 12</code>, in the middle
                <code>1 … 5 6 7 … 12</code>. The arrow at either end is
                disabled.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Pagination page={$page.manyPage} pageCount={12} />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                3 pages — no truncation
            </h2>
            <p class="text-sm text-global-text-subtle">
                A short range fits without an ellipsis — every page is shown.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Pagination page={$page.fewPage} pageCount={3} />
            </div>
        </section>
    </div>
));
