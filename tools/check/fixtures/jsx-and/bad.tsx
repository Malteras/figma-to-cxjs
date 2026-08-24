/**
 * Fixture: violates CHECKLIST.md item 7 — `{cond && <JSX/>}`. Accessor chains are proxy
 * objects and always truthy, so this form is non-reactive. Exists to be caught.
 */
declare const flag: boolean;

export const Bad = (
    <div class="row">
        {flag && <span text="shown" />}
        {flag && <>fragment</>}
    </div>
);
