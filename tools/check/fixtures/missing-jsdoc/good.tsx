/** Fixture: every exported symbol carries JSDoc, so the rule must stay quiet. */
export const Good = <div class="row" />;

/** Counts the items — documented, like the convention requires. */
export function goodHelper(items: string[]) {
    return items.length;
}

// A symbol that never leaves the file needs no JSDoc — the rule reads exports only.
const internal = 1;

/** Re-exporting an already-declared name adds nothing to document at the export site. */
export { internal };
