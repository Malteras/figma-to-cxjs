import { computable, createFunctionalComponent, Repeater } from "cx/ui";
import { Icon } from "cx/widgets";

import { WizardProps } from "./model";
import { buildRecords } from "./util";

/**
 * Catalog **Wizard** — the Telco DS "Wizard" horizontal stepper (section `1789:8595`,
 * container `1809:8616` `Orientation=Horizontal` over `Wizard Step`,
 * `State = Previous | Current | Next`). Kind-3: no cx stepper widget, so the whole thing
 * is composed here — a flex row of circular step badges + labels, driven by a `Repeater`
 * over `steps`.
 *
 * Each step's look is DERIVED from its position relative to `activeStep` (§7: the DS
 * `State` variant is runtime state, a single bound index, not a per-step prop): earlier
 * steps render **completed** (green badge + white check), the active one **current**
 * (dark badge + white number + dark label), later ones **upcoming** (light badge +
 * shadow + muted number). The status string is added as a state class
 * (`.wizardstep.previous` / `.current` / `.next`) that the SCSS keys the badge + label
 * colours off. See `model.ts` for the full mapping + the kind-3/§7 rationale.
 *
 * Non-interactive display indicator (the DS specs no hover/focus/click) — like
 * `StatusIcon`.
 */
export const Wizard = createFunctionalComponent(
    ({ steps, activeStep, className }: WizardProps) => (
        <div class="wizard" className={className}>
            <Repeater
                records={
                    activeStep
                        ? computable(activeStep, (i) => buildRecords(steps, i ?? 0))
                        : buildRecords(steps, 0)
                }
                recordAlias="$step"
                keyField="id"
            >
                <div class={["wizardstep", { bind: "$step.status" }]}>
                    <div class="wizardstep_badge">
                        {/* completed → check glyph; current/upcoming → the 1-based number */}
                        <Icon
                            name="check"
                            class="wizardstep_check"
                            visible={{ bind: "$step.completed" }}
                        />
                        <span
                            class="wizardstep_number"
                            text={{ bind: "$step.number" }}
                            visible={{ expr: "!{$step.completed}" }}
                        />
                    </div>
                    <div class="wizardstep_label" text={{ bind: "$step.label" }} />
                </div>
            </Repeater>
        </div>
    ),
);
