/**
 * Fixture: the same class string spelled out on every row. Three copies of one string is
 * the signal that the styling belongs on the component that owns those elements, written
 * once — see CHECKLIST.md item 3.
 */
export const Bad = (
    <div class="list">
        <div class="device_row flex gap-2">alpha</div>
        <div class="device_row flex gap-2">beta</div>
        <div class="device_row flex gap-2">gamma</div>
        <span className="device_row flex gap-2">delta</span>
    </div>
);
