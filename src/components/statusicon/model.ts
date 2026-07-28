import { ChildNode } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **StatusIcon** — the Telco DS "Status Icon" component (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, section `4565:802` → set `4568:672`, variants
 * `Mod = Default | Positive | Warrning | Danger`).
 *
 * **Renamed from the DS "Tree icons".** The DS name describes *where* it is used (the
 * leading adornment of a tree/list row), not *what* it is. The node is truth: the mod
 * axis is a **status** semantic (Default/Positive/Warning/Danger — the same family as
 * Tag/Toast/Alert), so the component is named after that. (Two DS mod spellings are
 * typos — `Warrning`, and on the sibling Toast `Pozitive`; flagged to the designer.)
 *
 * **Shape — a fixed two-chip pair (decided with the user).** `get_design_context` on the
 * variant (`4568:671`) shows the component is always a **left "type" chip + right
 * "status" chip**, fused into one **segmented pill**: each chip rounds only its *outer*
 * corners and is square where they meet (1px `space/00` seam). The two halves are NOT
 * independent chips and never swap sides — type is always left + neutral, status is
 * always right + mod-tinted. So the component is the pair itself (two fixed slots), not a
 * single reusable chip you compose twice. (An earlier build modelled it as a single chip
 * with a `side` prop — over-engineered; reverted to this fixed pair.)
 *
 * **Kind-3 (custom component).** cx ships no Chip / Badge / status-icon widget, and this
 * is pure presentation (no overlay/portal/interaction to reuse), so it is a standalone
 * `createFunctionalComponent` rendering two cx `<Icon>`s inside a styled `<div>` — the
 * same kind-3 plain-`<div>` pattern as `Tag` (unlike `Alert`, which extended `Toast`).
 *
 * **Non-interactive.** The DS node has no `State` axis (no hover / focus / active /
 * disabled) — it is a static indicator. So pitfalls P6 (mandatory hover/focus for
 * *interactive* components) does NOT apply: no interactive states are shipped, and none
 * are missing from the DS.
 *
 * §7 authoring-model note (glyphs are swappable slots): the DS master renders a fixed
 * `List` type glyph + the SAME placeholder `Check circle` status glyph across all four
 * mods — Figma placeholder content, not the component's identity (cf. the Button
 * placeholder-icon finding). So both glyphs are **required** content props the consumer
 * supplies per use (`typeIcon`: `list`/`server`/hexagon…; `statusIcon`: `check-circle`
 * done / `x-circle` error / `alert-circle` warning…). The mod tints ONLY the status
 * (right) chip → the class `` `${mod} statusicon_status` `` (`.positive.statusicon_status`
 * etc., mod before the element per the naming rules); `Default` is the neutral base (no
 * mod), and the type (left) chip is always neutral. The mod-name typo `Warrning` is
 * FIXED in the code-facing prop (`"warning"`); only the underlying token keeps the DS
 * spelling (`--color-warrning-*`) — same as `Tag`/`Alert`.
 */
export type StatusIconMod = "positive" | "warning" | "danger";

export interface StatusIconProps {
    /**
     * left chip glyph — the node/entity **type** indicator (`list`, `server`, hexagon…).
     * Always neutral. A cx `<Icon>` node (or any node).
     */
    typeIcon: ChildNode;
    /**
     * right chip glyph — the **status** indicator (`check-circle` done, `x-circle` error,
     * `alert-circle` warning…), tinted by `mod`. A cx `<Icon>` node (or any node). When
     * the pair is the only signal of status (no adjacent text), give the icon an
     * accessible name.
     */
    statusIcon: ChildNode;
    /** DS `Mod` variant — the STATUS (right) chip's semantic tint. Omit for `Default`. */
    mod?: StatusIconMod;
    /** extra class on the pair root. */
    className?: ClassProp;
}
