import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Avatar** + **UserBlock** — the Telco DS "Avatar" (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, page `405:1404`, set `275:179` "Ellipse 1",
 * `Circle = Image | Initial`) and its adjacent "User Block" (`275:198`).
 *
 * **Kind-3 (custom component)** — cx ships no Avatar / Image / Badge / Chip widget,
 * and an avatar is pure presentation (no overlay/portal/interaction to reuse), so it
 * is a standalone `createFunctionalComponent` (like `Card` / `Tag`, unlike `Alert`
 * which extended `Toast` for overlay behaviour).
 *
 * **Non-interactive.** The DS node has no `State` axis (no hover / focus / active /
 * disabled) — a 40px circle, nothing more. So pitfalls P6 (mandatory hover/focus for
 * interactive components) does NOT apply: no interactive states are shipped, and none
 * are missing from the DS.
 *
 * §7 authoring-prop drop (confirmed with the user):
 *  - The DS `Circle = Image | Initial` variant is a Figma authoring artifact, not
 *    real API. It is **content-driven** here: pass `image` → the photo variant; omit
 *    `image` and pass `initials` → the initial variant. Content-prop presence is the
 *    signal — no `circle`/`variant` enum. (`image` / `initials` are static config,
 *    resolved at build like `Tag`'s `icon ?? dot`; not store binds.)
 *
 * **DS GAP (flagged to the designer).** The Initial circle's *background fill* is NOT
 * token-bound in the DS — it was flattened to an image on export; only its 1px border
 * binds `global/border`. Provisionally bound to `strong/background-active` (the closest
 * existing neutral, mode-reactive) — see `index.scss`.
 */
export interface AvatarProps {
    /**
     * photo URL. Present → the **Image** variant (circular cover photo). Omit it (and
     * pass `initials`) for the **Initial** variant.
     */
    image?: string;
    /** the initial(s) shown when no `image` is given (DS "N"). */
    initials?: string;
    /** alt text for the photo (Image variant only). */
    alt?: string;
    /** extra class on the avatar root. */
    className?: ClassProp;
}

/**
 * Props for **UserBlock** — the DS "User Block" (`275:198`): an `Avatar` beside a
 * two-line text column (a semibold `title` over a regular `name`). Composes `Avatar`,
 * so it forwards the same content-driven avatar props (`image` / `initials` / `alt`).
 */
export interface UserBlockProps extends AvatarProps {
    /** the bold first line — DS `text/title/sm` (semibold). */
    title: string;
    /** the second line — DS `text/body/md` (regular), e.g. "Name Surname". */
    name: string;
}
