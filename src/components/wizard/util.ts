import { WizardRecord, WizardStep } from "./model";

/**
 * Resolve the raw `steps` into render records: assign a stable key + index + 1-based
 * number, and derive each step's `status`/`completed` from its position relative to
 * `activeStep`. Pure — no store access.
 *
 * @param activeStep index of the current step; clamped to `[0, steps.length - 1]`.
 *   `null`/`undefined` → `0` (first step current).
 */
export function buildRecords(
    steps: WizardStep[],
    activeStep?: number | null,
): WizardRecord[] {
    const active =
        typeof activeStep === "number"
            ? Math.min(Math.max(0, activeStep), steps.length - 1)
            : 0;
    return steps.map((step, i) => {
        const status = i < active ? "previous" : i === active ? "current" : "next";
        return {
            ...step,
            id: "w" + i,
            index: i,
            number: String(i + 1),
            status,
            completed: status === "previous",
        };
    });
}
