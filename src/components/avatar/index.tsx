import { createFunctionalComponent } from "cx/ui";

import { AvatarProps, UserBlockProps } from "./model";

/**
 * Catalog **Avatar** — the Telco DS "Avatar" (page `405:1404`, set `275:179`,
 * `Circle = Image | Initial`). See `model.ts` for the kind-3 rationale, the §7
 * content-driven drop, and the DS fill-token gap.
 *
 * A static, non-interactive 40px circle. **Content-driven variant** (§7): pass
 * `image` → a circular cover photo; omit `image` and pass `initials` → a centred
 * initial on a neutral fill + 1px `global/border` ring. The `image`/`initials`
 * presence is the only signal — no `circle`/`variant` enum (like `Tag`'s `icon ??`).
 *
 * Kind-3 plain `<div>` (no cx Avatar widget), so styling is BEM only — block
 * `.avatar`, elements via `&_*` (`.avatar_image` / `.avatar_initial`).
 */
export const Avatar = createFunctionalComponent(
    ({ image, initials, alt, className }: AvatarProps) => (
        <div class="avatar" className={className}>
            {image ? (
                <img class="avatar_image" src={image} alt={alt ?? ""} />
            ) : (
                <span class="avatar_initial">{initials}</span>
            )}
        </div>
    ),
);

/**
 * Catalog **UserBlock** — the DS "User Block" (`275:198`): an `Avatar` beside a
 * two-line text column (semibold `title` over regular `name`). Composes `Avatar` and
 * forwards its content-driven props, so the same avatar can be a photo or an initial.
 */
export const UserBlock = createFunctionalComponent(
    ({ image, initials, alt, title, name, className }: UserBlockProps) => (
        <div class="userblock" className={className}>
            <Avatar image={image} initials={initials} alt={alt} />
            <div class="userblock_text">
                <span class="userblock_title">{title}</span>
                <span class="userblock_name">{name}</span>
            </div>
        </div>
    ),
);
