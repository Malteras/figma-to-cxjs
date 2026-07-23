import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Button, PrivateStore, Window } from "cx/widgets";

/**
 * Showcase entry for the DS **Window** — mapped onto the CxJS `Window` overlay
 * widget (kind-1 leaf → widget; names align, no collision). Confirmed with the user
 * to map Window only (the sibling DS "Dropdown" surface on the same "Overlay" page
 * was deferred — kept scoped to the LookupField dropdown).
 *
 * Source of truth: the DS "Overlay" page (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `186:794`) — the `Window` component `186:963` (Mod=Default). The DS Window is one
 * translucent surface (`overlay/background` #fcfcfddf) with an `elevation/50` shadow
 * + a 14px backdrop blur, radius/md 16 corners, and a header row of
 * [placeholder brand icon + "Title"] + an open header slot + a close ✕.
 *
 * cx DOM: `.cxb-window` > `<header .cxe-window-header>` (title text + header
 * ContentPlaceholder + close `Button mod="hollow" icon="close"`) > `.cxe-window-body`
 * > `<footer .cxe-window-footer>`. The reconciliation lives in
 * `src/theme/maps/window.scss` (radius/md corners) + `src/theme/overrides/window.scss`
 * (the backdrop blur) + two corrected `--cx-window-header-*` tokens in tailwind.css;
 * everything else rides the #15 `--cx-window-*` layer. See the §8 findings entry.
 *
 * §6/§7 notes:
 *   • The DS title's leading brand icon is a PLACEHOLDER glyph (like the Button's
 *     alert-triangle), not part of the Window's identity — cx's title is text-only,
 *     which is faithful. The open "Window Header Slot" is consumer content.
 *   • DS `showTitle` / `showFooter` are Figma layer-visibility booleans (§7), NOT
 *     props: cx shows the title when `title` is set and the footer when `footer` is
 *     passed. The footer slot is hidden in the DS by default; the demo passes a
 *     `footer` to exercise it.
 *
 * ⚠️ The DS Window node ships ONLY Mod=Default — no hover/focus/active/disabled
 * states are specced (P6). The one interactive sub-element, the close ✕, gets cx's
 * a11y defaults (hollow hover tint + focus ring). Flagged to the designer.
 *
 * The Window is a portal/overlay (fixed-position, modal backdrop), so it's shown
 * live via a trigger button rather than as a static tile.
 */
const { $local } = createModel<{
    $local: { open: boolean };
}>();

export const WindowShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Window</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf → CxJS <code>Window</code>. One translucent{" "}
                <code>overlay/background</code> surface with an <code>elevation/50</code>{" "}
                drop shadow, a 1px inner highlight, a 14px backdrop blur, and{" "}
                <code>radius/md</code> (16px) corners. The header carries the title +
                a close ✕; the body and footer are open slots. Shown live below — the
                Window portals to a centered modal.
            </p>
        </header>

        <PrivateStore>
            <section class="flex flex-col gap-3">
                <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                    Live — modal window
                </h2>
                <p class="text-sm text-global-text-subtle">
                    Open the window, then close it with the header ✕ or the footer
                    button. The translucent surface frosts the dimmed page behind it.
                </p>
                <div>
                    <Button
                        mod="primary"
                        text="Open window"
                        onClick={(_e, { store }) => store.set($local.open, true)}
                    />
                </div>

                <Window
                    visible={$local.open}
                    title="Title"
                    center
                    modal
                    footer={
                        <div class="flex justify-end gap-2 p-3">
                            <Button mod="hollow" text="Cancel" dismiss />
                            <Button mod="primary" text="Confirm" dismiss />
                        </div>
                    }
                >
                    <div class="flex flex-col gap-2 p-4 text-sm text-global-text max-w-sm">
                        <p>
                            The DS Window is a single translucent surface — the header,
                            body and footer share one <code>overlay/background</code>{" "}
                            fill with no dividing bars.
                        </p>
                        <p class="text-global-text-subtle">
                            The header ✕ is a hollow close button; the footer here shows
                            the (DS-hidden-by-default) footer slot in use.
                        </p>
                    </div>
                </Window>
            </section>
        </PrivateStore>
    </div>
));
