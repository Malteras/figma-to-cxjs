/** Fixture: the same conditional written the way the convention requires — `visible`. */
declare const flag: boolean;

/** The conditional expressed with `visible`, the reactive form. */
export const Good = (
    <div class="row">
        <span visible={flag} text="shown" />
        <span text="always shown" />
    </div>
);
