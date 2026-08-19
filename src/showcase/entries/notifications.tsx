import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Button, PrivateStore } from "cx/widgets";

import { Notifications } from "../../components/notifications";
import { DS_PLACEHOLDER_ROWS } from "../../components/notifications-dropdown";
import { Section } from "../../components/section";

/**
 * Showcase entry for the Telco DS **Notifications** — the header bell (component set
 * master `2451:12445`, variant `Open=False`), as placed in the App Layout header
 * (`2445:11604`). Mapped as a kind-3 catalog component composing a cx `Button` on
 * `mod="hollow"` (see `components/notifications/model.ts`).
 *
 * Three sections: the **two states of the node** side by side (dot off / dot on), a
 * **live toggle** so the indicator can be flipped against a store binding — which is
 * how a real app drives it (an unread count reduced to a boolean) — and the **panel the
 * bell opens**.
 *
 * MANDATORY STATES (pitfalls P6): the node draws only the resting look, but hover,
 * pressed and focus all come from the themed cx `Button` — the `hollow` map in
 * `theme/maps/button.scss`, which carries the DS "Subtle" hover/active fills and the
 * standard focus ring. No designer flag is needed here (the App Layout's sidebar toggle
 * is in exactly the same position).
 *
 * 🛑 **The panel has no real content in the design.** The DS Notifications Dropdown
 * (`2452:12593`) is four identical rows reading "Menu Label" over "Manu Description",
 * each with the same settings gear — the generic Menu Item with its factory text left
 * in. Nothing says what a real notification looks like, and there is no empty state.
 * Reproduced as drawn apart from the DS's misspelling of "Menu", which is put right here
 * exactly as it is for the User Menu row. Both the missing design and the corrected word
 * are routed to the UI designer (see `components/notifications-dropdown`).
 */
const { $local } = createModel<{
    $local: {
        /** drives the demo toggle in the live section */
        unread: boolean;
        /** open/closed for the panel demo in the last section */
        panelOpen: boolean;
    };
}>();

export const NotificationsShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Notifications</h1>
            <p class="text-sm text-global-text-subtle">
                The App Layout header's bell — a cx <code>Button</code> on{" "}
                <code>mod="hollow"</code> (the reconciled DS &ldquo;Subtle&rdquo;
                styling: no fill, no border, no shadow) carrying the DS{" "}
                <code>bell</code> glyph, with an 8px <code>danger/background</code> dot
                pinned just right of centre when there is something unread. The dot is
                decorative — the unread state is announced from a hidden live region
                beside it, so screen-reader users get what sighted users read off the red
                circle.
            </p>
        </header>

        <Section title="States">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex flex-col items-center gap-2">
                    <Notifications />
                    <span class="text-xs text-global-text-subtle">
                        nothing unread
                    </span>
                </div>
                <div class="flex flex-col items-center gap-2">
                    <Notifications showIndicator />
                    <span class="text-xs text-global-text-subtle">unread</span>
                </div>
            </div>
        </Section>

        <Section title="Live — bound indicator">
            <PrivateStore>
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        <code>showIndicator</code> is a binding, so an app switches the
                        dot by writing one flag.
                    </p>
                    <div class="flex items-center gap-3">
                        <Notifications showIndicator={$local.unread} />
                        <Button
                            mod="hollow"
                            text="Toggle unread"
                            onClick={(e, { store }) => {
                                store.toggle($local.unread);
                            }}
                        />
                    </div>
                </div>
            </PrivateStore>
        </Section>

        <Section title="The panel it opens">
            <PrivateStore>
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        Hand the bell <code>items</code> and an <code>open</code> flag
                        and it owns the DS Notifications Dropdown: click to open, then
                        Escape, a click outside, or a row to close. Hover a row for the
                        DS tint, or tab into the panel and use ↑/↓ for the teal focus
                        ring — the rows are cx menu items, already reconciled against
                        the DS's own four-state Menu Item.
                    </p>
                    <p class="text-sm text-global-text-subtle">
                        The four rows are the design's own placeholders: the same label,
                        the same description and the same settings gear on every one.
                        There is no notification design to build from — that gap is
                        flagged to the designer rather than filled in here. The one
                        change is the spelling: the design writes &ldquo;Manu
                        Description&rdquo;, and that word is put right here, exactly as
                        it is for the User Menu row.
                    </p>
                    <Notifications
                        showIndicator
                        items={DS_PLACEHOLDER_ROWS}
                        open={$local.panelOpen}
                    />
                </div>
            </PrivateStore>
        </Section>
    </div>
));
