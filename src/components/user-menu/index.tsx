import { createFunctionalComponent } from "cx/ui";

import { Avatar } from "../avatar";
import { UserMenuProps } from "./model";

/**
 * Catalog **User Menu** — the Telco DS "User Manu" (frame `662:4601`, states `Idle` /
 * `Hover` / `Active`): the profile row that sits at the bottom of the sidebar, made
 * interactive.
 *
 * ```
 * <UserMenu image={photo} title="Title" name="Name Surname" onClick={openAccountMenu} />
 * <UserMenu initials="N" title={$page.user.role} name={$page.user.name} onClick={…} />
 * ```
 *
 * An `Avatar` beside a two-line text column — a semibold title over a regular name —
 * inside one control. Resting it has no fill at all (the sidebar canvas shows through);
 * hovering and pressing tint it with the DS's two canvas interaction shades. See
 * `model.ts` for why it doesn't reuse `UserBlock`, the DS name typo, the missing focus
 * state, and why the DS `Active` dropdown is the caller's business rather than this
 * component's.
 *
 * The control is a `<div role="button">` with `tabIndex` and Enter/Space, not a raw
 * `<button>` — house style, and the cx `Button` widget's box would have to be unwound
 * rule by rule to reach a fill-less avatar row (same call as the Accordion header).
 */
export const UserMenu = createFunctionalComponent(
    ({ image, initials, alt, title, name, onClick, className }: UserMenuProps) => (
        <div
            class="usermenu"
            className={className}
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e, instance) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick?.(e, instance);
                }
            }}
        >
            <Avatar image={image} initials={initials} alt={alt} />
            <div class="usermenu_text">
                <span class="usermenu_title" text={title} />
                <span class="usermenu_name" text={name} />
            </div>
        </div>
    ),
);
