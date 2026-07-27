import { createModel } from "cx/data";
import { computable, createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { Breadcrumbs } from "../../components/breadcrumbs";
import { BreadcrumbItem } from "../../components/breadcrumbs/model";

/**
 * Showcase entry for the Telco DS **Breadcrumb** family (node `1937:3966`). Mapped
 * as a custom kind-3 component (no cx Breadcrumb widget; see
 * `components/breadcrumbs/model.ts`). The trail is data-driven (`items` array).
 *
 * The first two demos are **live**: `activeIndex` is bound to a store slot, so
 * clicking a crumb navigates up to that level, the back button steps up one, and the
 * readout below reflects the current page — the same live-binding shape as
 * Pagination's `page`. The third demo is static, showing the `title` prefix.
 *
 * ⚠️ The DS defines no focus state for breadcrumb items — the a11y focus ring is a
 * default applied here and flagged to the designer (pitfalls P6).
 */
const trail: BreadcrumbItem[] = [
    { text: "Home", href: "#" },
    { text: "Projects", href: "#" },
    { text: "Telco DS", href: "#" },
    { text: "Components", href: "#" },
    { text: "Breadcrumb", href: "#" },
];

const titledTrail: BreadcrumbItem[] = [
    { text: "Home", href: "#" },
    { text: "Reports", href: "#" },
    { text: "Breadcrumb", title: "Title" }, // current page with a "Title -" prefix
];

const deepest = trail.length - 1;

const { $page } = createModel<{
    $page: {
        stdIndex: number;
        innerIndex: number;
    };
}>();

/** Current page label for a given store slot (unset → deepest). */
const currentLabel = (slot: any) =>
    computable(slot, (i: number) => trail[typeof i === "number" ? i : deepest].text);

export const BreadcrumbsShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Breadcrumb</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (cx has no Breadcrumb widget). A{" "}
                <code>/</code>-separated trail of link items, the last marked the
                current page. Idle links are <code>global/text-subtle</code> and
                turn <code>global/text-accent</code> (teal) on hover. Bind{" "}
                <code>activeIndex</code> to make the trail live navigation.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live — Breadcrumbs (floating back button)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Click any crumb to navigate up to it, or the back button to step up
                one level. The trail shortens and the readout updates.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Breadcrumbs items={trail} activeIndex={$page.stdIndex} />
                <div class="flex items-center gap-3">
                    <span class="text-sm text-global-text-subtle">
                        Current page:{" "}
                        <b class="text-global-text" text={currentLabel($page.stdIndex)} />
                    </span>
                    <Button
                        mod="hollow"
                        text="Go to deepest"
                        onClick={(_e, { store }) => store.set($page.stdIndex, deepest)}
                    />
                </div>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live — Inner Breadcrumbs (<code>mod="inner"</code>)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Same live navigation, secondary-context styling: a plain ghost back
                button, tighter gap, and a grey pill (
                <code>strong/background-hover</code>) on hover.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Breadcrumbs items={trail} activeIndex={$page.innerIndex} mod="inner" />
                <div class="flex items-center gap-3">
                    <span class="text-sm text-global-text-subtle">
                        Current page:{" "}
                        <b class="text-global-text" text={currentLabel($page.innerIndex)} />
                    </span>
                    <Button
                        mod="hollow"
                        text="Go to deepest"
                        onClick={(_e, { store }) => store.set($page.innerIndex, deepest)}
                    />
                </div>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Static — <code>Title -</code> prefix, no back button
            </h2>
            <p class="text-sm text-global-text-subtle">
                Omit both <code>onBack</code> and <code>activeIndex</code> and the
                leading button disappears; links navigate via their <code>href</code>.
                The current page carries a regular-weight <code>Title -</code> prefix.
            </p>
            <div class="p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Breadcrumbs items={titledTrail} />
            </div>
        </section>
    </div>
));
