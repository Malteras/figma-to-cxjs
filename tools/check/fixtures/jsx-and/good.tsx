/** Fixture: the same conditional written the way the convention requires — `visible`. */
declare const flag: boolean;

export const Good = (
    <div class="row">
        <span visible={flag} text="shown" />
    </div>
);
