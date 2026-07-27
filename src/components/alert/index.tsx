import { createFunctionalComponent } from "cx/ui";
import { Icon, Toast } from "cx/widgets";

import { AlertProps } from "./model";

/**
 * Catalog **Alert** — the Telco DS "Alert" (section `273:593` → frame `275:69`,
 * `Mod = Danger | Warning | Positive`), built as a functional component that
 * **extends the cx `Toast` overlay**. See `model.ts` for the mapping rationale and
 * the §7 prop drops.
 *
 * The DS banner content is rendered INSIDE a `<Toast styled={false}>`: the overlay
 * supplies the top-center portal ("toaster"), enter/leave transition, `timeout`
 * auto-dismiss, and the re-fireable `visible` binding; `styled={false}` drops the
 * `.cxb-toast` pill chrome (bg / shadow / border / radius / font) so only the DS
 * Alert styling in `index.scss` paints. The trigger binding is `open` (forwarded to
 * `Toast.visible` — `createFunctionalComponent` reserves `visible` for the wrapper).
 *
 * `inline` renders the banner as a **plain in-flow div, bypassing `Toast`** (for
 * static preview swatches). This is deliberate: cx's `inline` Toast never creates a
 * container element, yet `Toast.overlayDidUpdate`/`overlayWillUnmount` dereference
 * `el.style` — so an inline Toast crashes on mount/unmount. Branching to a bare div
 * avoids that path entirely; the overlay path is only taken for the real top-center
 * alert.
 *
 * `mod` is a plain build-time prop, so — like `Card` — the class string resolves
 * once: `` `${mod} alert` `` → `.danger.alert` (mod before the block, per naming).
 *
 * §7 optional content: `title` / `text` render only when passed (presence is the
 * signal — ternary, not the forbidden `&&`). The leading glyph defaults to the DS
 * `alert-circle` and is overridable via `icon`.
 *
 * ⚠️ MANDATORY STATES (pitfalls P6): the DS specs NO hover/focus for its one
 * interactive sub-element, the close ✕. Applied the a11y defaults anyway (neutral
 * opacity hover + `--cx-theme-focus-box-shadow` focus-visible ring, in `index.scss`)
 * and flagged the gap to the UI designer (Marko Sikirica).
 */
export const Alert = createFunctionalComponent(
    ({
        mod = "danger",
        title,
        text,
        icon,
        onClose,
        open,
        inline,
        timeout,
        placement = "top",
        className,
    }: AlertProps) => {
        const banner = (
            <div class={`${mod} alert`} className={className} role="alert">
                <div class="alert_body">
                    {icon ?? (
                        <Icon
                            name="alert-circle"
                            class="alert_icon size-4 shrink-0"
                        />
                    )}
                    <div class="alert_text">
                        {title ? <div class="alert_title">{title}</div> : null}
                        {text ? <div class="alert_message">{text}</div> : null}
                    </div>
                </div>
                {onClose ? (
                    <div
                        role="button"
                        tabIndex={0}
                        class="alert_close"
                        aria-label="Dismiss"
                        onClick={onClose}
                        onKeyDown={(e, instance) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onClose(e, instance);
                            }
                        }}
                    >
                        <Icon name="close" class="size-4" />
                    </div>
                ) : null}
            </div>
        );

        // Static preview → plain in-flow div (bypass Toast; see the JSDoc). Overlay →
        // the chrome-less Toast portal to the top-center toaster.
        return inline ? (
            banner
        ) : (
            <Toast
                // `styled: false` strips the .cxb-toast chrome (see JSDoc). cx reads it
                // at runtime, but `ToastConfig` doesn't declare `styled` as a settable
                // prop, so it's injected via an `as any` spread to bypass the JSX
                // excess-property check while `visible`/`timeout`/`placement` stay typed.
                {...({ styled: false } as any)}
                visible={open}
                timeout={timeout}
                placement={placement}
            >
                {banner}
            </Toast>
        );
    },
);
