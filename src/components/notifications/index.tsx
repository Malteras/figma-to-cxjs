import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { NotificationsProps } from "./model";

/**
 * Catalog **Notifications** — the DS "Notifications" bell (master `2451:12445`,
 * `Open=False`), as placed in the App Layout header (`2445:11604`).
 *
 * ```
 * <Notifications showIndicator={$page.hasUnread} onClick={…} />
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
 * The wrapper exists solely to give the dot something to be positioned against — it
 * shrink-wraps the button, so the dot's percentages resolve against the button's own
 * 34px box.
 *
 * **The button must stay childless.** cx only centres an icon-only button's glyph while
 * it can see no content (it adds `cxs-empty` and drops the text-side padding); giving it
 * even a `position: absolute`, zero-size child re-instates a 24px left padding and
 * shifts the bell 4px off centre. That is why the name is an `aria-label` and the unread
 * phrase lives in the dot rather than inside the button.
 *
 * See `model.ts` for the node's token bindings, the accessible-name construction, and
 * the deferred `Open=True` / `Notifications Dropdown` scope decision.
 */
export const Notifications = createFunctionalComponent(
    ({
        showIndicator,
        label = "Notifications",
        indicatorLabel = "unread",
        onClick,
        className,
    }: NotificationsProps) => (
        <div class="notifications" className={className}>
            <Button
                mod="hollow"
                icon="bell"
                aria-label={label}
                onClick={onClick}
            />

            <span class="sr-only" role="status">
                <span text={indicatorLabel} visible={showIndicator} />
            </span>

            <span class="notifications_indicator" visible={showIndicator} />
        </div>
    ),
);
