import { createFunctionalComponent, expr } from "cx/ui";
import { Button } from "cx/widgets";

import { NotificationsDropdown } from "../notifications-dropdown";
import { NotificationsProps } from "./model";

/**
 * Catalog **Notifications** — the DS "Notifications" bell (master `2451:12445`,
 * `Open=False`), as placed in the App Layout header (`2445:11604`).
 *
 * ```
 * <Notifications showIndicator={$page.hasUnread} onClick={…} />
 * <Notifications items={rows} open={$m.$app.notificationsOpen} />
 * ```
 *
 * A cx `Button` on `mod="hollow"` carrying the DS `bell` glyph, with the unread dot
 * absolutely placed over it. `hollow` is the reconciled DS "Subtle" styling — no fill,
 * no border, no shadow — which is exactly what the node draws, and the same mod the App
 * Layout's sidebar toggle sits on, so the two header buttons stay identical through any
 * future theme change. Hover, pressed and focus therefore come from the themed widget
 * (P6 satisfied without a designer flag, even though the node shows only the resting
 * state).
 *
 * The wrapper exists to give the dot something to be positioned against — it
 * shrink-wraps the button, so the dot's percentages resolve against the button's own
 * 34px box. It doubles as what the panel hangs off: the panel looks for `.notifications`
 * to work out where to appear, so the two cannot drift apart.
 *
 * **The panel is optional.** Given `items` and `open`, the bell opens the DS
 * Notifications Dropdown (`components/notifications-dropdown`) and clicking toggles it;
 * given neither, this is the bare button it has always been. `onClick` fires either way.
 *
 * **The button must stay childless.** cx only centres an icon-only button's glyph while
 * it can see no content (it adds `cxs-empty` and drops the text-side padding); giving it
 * even a `position: absolute`, zero-size child re-instates a 24px left padding and
 * shifts the bell 4px off centre. That is why the name is an `aria-label` and the unread
 * phrase lives in the dot rather than inside the button.
 *
 * See `model.ts` for the node's token bindings, the accessible-name construction, and
 * why the open flag is the caller's rather than a private one.
 */
export const Notifications = createFunctionalComponent(
    ({
        showIndicator,
        label = "Notifications",
        indicatorLabel = "unread",
        items,
        open,
        onClick,
        className,
    }: NotificationsProps) => {
        // A build-time presence check on two STATIC props — not the reactive
        // `{accessorChain && <jsx>}` pitfall. `items` is a plain array and `open` is an
        // accessor chain, and whether either was passed is decided once, here and never
        // again. `visible` is the wrong tool for it: the panel's own `visible` is already
        // spoken for by `open`, and a caller who passed no panel has nothing to hide.
        //
        // Same shape, and the same reasoning, as the Breadcrumbs' `showBack` deciding
        // whether a back button exists at all.
        const hasPanel = !!items && !!open;

        return (
            <div class="notifications" className={className}>
                <Button
                    mod="hollow"
                    icon="bell"
                    aria-label={label}
                    // Only when there IS a panel — a bell that opens nothing is a plain
                    // button, and claiming it expands something would be a lie.
                    //
                    // Rendered as a STRING, not a boolean: a false boolean drops the
                    // attribute entirely, and "has a panel, currently shut" has to be
                    // announced rather than implied by silence. Same treatment as the
                    // App Layout's own navigation-panel toggle.
                    aria-expanded={
                        hasPanel
                            ? expr(open!, (v: boolean) => (v ? "true" : "false"))
                            : undefined
                    }
                    onClick={(e, instance) => {
                        if (open) instance.store.toggle(open);
                        onClick?.(e, instance);
                    }}
                />

                <span class="sr-only" role="status">
                    <span text={indicatorLabel} visible={showIndicator} />
                </span>

                <span class="notifications_indicator" visible={showIndicator} />

                {hasPanel ? (
                    <NotificationsDropdown items={items!} open={open!} />
                ) : null}
            </div>
        );
    },
);
