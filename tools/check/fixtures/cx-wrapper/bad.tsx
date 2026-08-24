/**
 * Fixture: violates CHECKLIST.md item 8 — the legacy `<cx>` wrapper. This TS-first build
 * has no transform plugin and does not need it. Exists to be caught.
 */
export const Bad = (
    <cx>
        <div class="row" />
    </cx>
);
