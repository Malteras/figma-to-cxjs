import { AccessorChain } from "cx/data";
import { ChildNode, StringProp } from "cx/ui";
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
    /**
     * the tag label (DS "Label").
     *
     * Reactive (`StringProp`), because a status chip almost always reads its word off a
     * record — the device screen's Status tag says whatever the device the address
     * points at says. A plain literal still works and is what the showcase passes.
     */
    text: StringProp;
    /**
     * DS `Mod` variant — the tag's semantic colour. Omit for the neutral `Default`.
     *
     * Takes a store binding as well as a literal, because a status chip's colour
     * usually travels with the thing it is labelling: the device screen reads both the
     * word and its colour off the device record, and both have to change together when
     * the address points somewhere else. That works without any special handling —
     * `class` is a structured prop, so cx resolves a binding sitting inside the class
     * array the same way it resolves one on any other prop.
     */
    mod?: TagMod | AccessorChain<TagMod | undefined>;
    /**
     * leading glyph. Defaults to the DS status `dot-circle` (a solid disc in the mod's
     * text colour); pass a node to override it (e.g. `<Icon name="check" />`).
     */
    icon?: ChildNode;
    /** extra class on the tag root. */
    className?: ClassProp;
}
