/**
 * Fixture: the same markup with each row styled by its own class — no string reaches three
 * copies, so the rule must stay quiet. Two copies are deliberate: the rule fires at three,
 * not at the first repetition.
 */
export const Good = (
    <div class="list">
        <div class="device_row">alpha</div>
        <div class="device_row">beta</div>
        <div class="device_meta flex gap-2">gamma</div>
    </div>
);
