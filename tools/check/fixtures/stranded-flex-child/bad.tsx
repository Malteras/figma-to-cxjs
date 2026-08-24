/**
 * Fixture: flex-child utilities under a parent whose OWN classes are all utilities and
 * include no `flex` — so the parent's layout is fully visible here, and these children
 * stretch or shrink against nothing. Candidates only: the parent could still be made a
 * flex container from somewhere this file cannot show, so these are warnings.
 */
export const Bad = (
    <div class="p-4 gap-2">
        <div class="flex-1">stretches into nothing</div>
        <span class="shrink-0">nothing to shrink from</span>
    </div>
);
