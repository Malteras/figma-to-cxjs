/**
 * Fixture: violates CHECKLIST.md item 9 — inline `style` / `styles`. Both spellings are
 * caught; styling belongs in the component's SCSS. Exists to be caught.
 */
export const Bad = (
    <div class="row">
        <div style={{ color: "red" }} />
        <span styles="color: red" />
    </div>
);
