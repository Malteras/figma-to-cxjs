import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Wizard** — the Telco DS "Wizard" horizontal stepper (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, section `1789:8595`: the `Wizard` container `1809:8616`
 * `Orientation=Horizontal` over `Wizard Step` `1808:8604`/`1789:8601`/`1789:8599`,
 * `State = Previous | Current | Next`). Named after its behaviour — cx ships no
 * Wizard/Stepper widget — while the nav label keeps the DS name "Wizard". (The DS's
 * *vertical* orientation is a different component entirely — an activity/event log —
 * mapped separately as `Timeline`.)
 *
 * **Kind-3 (custom component).** No cx widget covers a stepper (checked the full
 * `cx/widgets` inventory), and it is pure presentation (no overlay/portal/interaction to
 * reuse), so it is a standalone `createFunctionalComponent`: a flex row of circular step
 * badges + labels, driven by a `Repeater`.
 *
 * **Data-driven (`steps` array + `Repeater`), not an open children slot.** Steps are
 * homogeneous label data and the *current* step is the wizard's own runtime pointer, so
 * an array lets the component own the one rule the DS encodes as a per-master variant:
 * each step's `Previous`/`Current`/`Next` look is DERIVED from its position relative to
 * `activeStep`, not declared per step.
 *
 * **§7 authoring-artifact drop — the `State` variant is NOT a prop.** The DS master
 * carries `State = Previous | Current | Next` because Figma needs one static master per
 * look; in CxJS "which step is current" is runtime state, so it lives in a single bound
 * `activeStep` index and the three looks are computed:
 *  - index `< activeStep` → **previous** (completed): filled `positive/background` badge,
 *    white **check** glyph (not a number), muted label.
 *  - index `=== activeStep` → **current**: filled `accent/background` badge, white number,
 *    **dark** (`global/text`) label.
 *  - index `> activeStep` → **next** (upcoming): light `strong/background` badge +
 *    `elevation/30` shadow, muted number, muted label.
 *
 * The DS master's "3 / 3" badge numbers are Figma **placeholder** content (like the
 * Button's placeholder icon); the real number is the step's 1-based position.
 *
 * **Non-interactive (matches the DS).** The DS defines only progress states — no
 * `State=Hover`/`Focus`, no click target — so this is a display-only progress indicator,
 * like `StatusIcon`. Pitfalls P6 (mandatory hover/focus) applies to *interactive*
 * components; if step-click navigation is wanted later, the DS must first spec hover/focus
 * (→ route to the designer).
 */
export interface WizardStep {
    /** step label shown under the badge */
    label: string;
}

/** One rendered record — a `WizardStep` plus the positional flags the `Repeater` needs. */
export interface WizardRecord extends WizardStep {
    /** stable Repeater key */
    id: string;
    /** the step's index in `steps` */
    index: number;
    /** 1-based position, shown in the badge for the current/upcoming steps */
    number: string;
    /** derived look: `"previous"` | `"current"` | `"next"` — added as a state class */
    status: "previous" | "current" | "next";
    /** `status === "previous"` — show the check glyph instead of the number */
    completed: boolean;
}

export interface WizardProps {
    /** the steps, in order (first → last) */
    steps: WizardStep[];
    /**
     * OPTIONAL two-way bound index of the current step (a typed accessor chain, e.g.
     * `$page.step`). Steps before it render completed, the one at it renders current, and
     * later ones render upcoming. Typed `AccessorChain`, not a literal, because it must be
     * a real binding to stay reactive (it feeds `computable`). Omitted → static, defaults
     * to the first step current.
     */
    activeStep?: AccessorChain<number>;
    /** extra class on the `.wizard` row root */
    className?: ClassProp;
}
