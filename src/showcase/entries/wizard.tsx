import { createModel } from "cx/data";
import { computable, createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { Wizard } from "../../components/wizard";
import { WizardStep } from "../../components/wizard/model";

/**
 * Showcase entry for the Telco DS **Wizard** horizontal stepper (section `1789:8595`,
 * `Orientation=Horizontal`). Mapped as a custom kind-3 component (no cx stepper widget;
 * see `components/wizard/model.ts`).
 *
 * The first demo is **live**: `activeStep` is bound to a store slot, so the Prev/Next
 * buttons advance the wizard — steps before the pointer render completed (green check),
 * the one at it current (dark badge + dark label), later ones upcoming (light badge +
 * shadow). The `State` variant is derived from that single index (§7), not set per step.
 * The second demo is static (`activeStep` omitted → first step current).
 *
 * Non-interactive display indicator — the DS specs no hover/focus/click on steps, so none
 * is shipped (pitfalls P6 applies to interactive components only).
 */
const steps: WizardStep[] = [
    { label: "Service" },
    { label: "Allocation" },
    { label: "Aggregation" },
    { label: "Summery" },
];

const lastStep = steps.length - 1;

const { $page } = createModel<{
    $page: {
        step: number;
    };
}>();

const clamp = (i: number) => Math.min(Math.max(0, i), lastStep);

export const WizardShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Wizard</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (cx has no stepper widget). A horizontal row of numbered
                step badges: completed steps show a green <code>check</code>, the current
                step a dark badge + dark label, upcoming steps a light shadowed badge. Bind{" "}
                <code>activeStep</code> to a store slot to drive progress.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live — bound <code>activeStep</code>
            </h2>
            <p class="text-sm text-global-text-subtle">
                Advance with Prev/Next; the badges recompute from the single{" "}
                <code>activeStep</code> index.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Wizard steps={steps} activeStep={$page.step} />
                <div class="flex items-center gap-3">
                    <Button
                        mod="hollow"
                        text="Prev"
                        onClick={(_e, { store }) =>
                            store.set($page.step, clamp((store.get($page.step) ?? 0) - 1))
                        }
                    />
                    <Button
                        mod="primary"
                        text="Next"
                        onClick={(_e, { store }) =>
                            store.set($page.step, clamp((store.get($page.step) ?? 0) + 1))
                        }
                    />
                    <span class="text-sm text-global-text-subtle">
                        Current step:{" "}
                        <b
                            class="text-global-text"
                            text={computable($page.step, (i: number) =>
                                steps[clamp(typeof i === "number" ? i : 0)].label,
                            )}
                        />
                    </span>
                </div>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Static — <code>activeStep</code> omitted (first step current)
            </h2>
            <div class="p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Wizard steps={steps} />
            </div>
        </section>
    </div>
));
