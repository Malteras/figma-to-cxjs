/**
 * Fixture: the shapes the rule must leave alone — a real flex parent, the spacer div, a
 * parent styled by a component class (its `display: flex` lives in SCSS, invisible from
 * here), and an element whose parent cannot be seen at all.
 */
export const Good = (
    <div class="toolbar flex gap-2">
        <span class="shrink-0" text="label" />
        <div class="flex-1 ml-auto" />
        <span text="right side" />
    </div>
);

/** A parent whose flex comes from its own stylesheet — unknowable here, so no warning. */
export const StyledParent = (
    <div class="alert_body">
        <span class="shrink-0" text="icon" />
        <span text="message" />
    </div>
);

/** The parent is whatever renders this — unknowable here, so no warning. */
export const Rootless = <div class="flex-1 h-full" />;
