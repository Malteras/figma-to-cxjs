import { ChildNode } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Tag** — the Telco DS "Tag" set (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, section `201:636` → set `204:654`, variants
 * `Mod = Default | Positive | Warrning | Danger`).
 *
 * **Kind-3 (custom component)** — cx ships no Tag / Chip / Badge widget, and a tag is
 * pure presentation (no overlay/portal/interaction to reuse), so it is a standalone
 * `createFunctionalComponent` (like `Card` / `Breadcrumbs`, unlike `Alert` which
 * extended `Toast` for overlay behaviour).
 *
 * **Non-interactive.** The DS node has no `State` axis (no hover / focus / active /
 * disabled) and no close ✕ — it is a static status label. So pitfalls P6 (mandatory
 * hover/focus for interactive components) does NOT apply: no interactive states are
 * shipped, and none are missing from the DS.
 *
 * §7 authoring-prop drops (Figma artifacts, not CxJS API; the dot decision confirmed
 * with the user):
 *  - `showIcon` — a Figma layer-visibility toggle. Dropped: the leading glyph is a
 *    **semantic status dot shown by default** (`icon` unset → the DS `dot-circle`
 *    glyph in the mod's text colour), overridable by passing `icon`. Content-prop
 *    presence is the signal, so no separate boolean.
 *
 * Mods map 1:1 to a `mod` prop → the class `` `${mod} tag` `` (`.positive.tag` etc.,
 * mod before the block per the naming rules). The DS `Default` variant is the base
 * (no mod). The DS mod-name typo `Warrning` is FIXED in the code-facing prop
 * (`"warning"`); only the underlying token keeps the DS spelling
 * (`--color-warrning-*`) — same convention as `Alert`.
 */
export type TagMod = "positive" | "warning" | "danger";

export interface TagProps {
    /** the tag label (DS "Label"). */
    text: string;
    /** DS `Mod` variant — the tag's semantic colour. Omit for the neutral `Default`. */
    mod?: TagMod;
    /**
     * leading glyph. Defaults to the DS status `dot-circle` (a solid disc in the mod's
     * text colour); pass a node to override it (e.g. `<Icon name="check" />`).
     */
    icon?: ChildNode;
    /** extra class on the tag root. */
    className?: ClassProp;
}
