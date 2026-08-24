/**
 * Fixture: wrappers each holding exactly one child that could carry the wrapper's props
 * itself. Only a person can give the verdict — the child's type decides — so these come
 * back as warnings, candidates to look at, never failures.
 */
export const Bad = (
    <div class="toolbar">
        <div class="card">
            <span class="card_title">Devices</span>
        </div>
        <div visible={false}>
            <span text="shown together or not at all" />
        </div>
    </div>
);
