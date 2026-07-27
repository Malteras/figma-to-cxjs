import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Button, Icon, PrivateStore, Toast } from "cx/widgets";

/**
 * Showcase entry for the DS **Toast** — mapped onto the CxJS `Toast` overlay widget
 * (kind-1 leaf → widget; names align, no collision). Like Tooltip/Window it has no
 * `components/` folder — the widget carries the behaviour; only theming + a showcase
 * are added.
 *
 * Source of truth: the DS "Alerts, Tag & Toasts" page (file `YNlF4oqlgUjnRPRW7AWVZg`,
 * node `201:635`) → the "Toast" section `1764:4114` → the `Toast Message` component
 * `663:497`. Each variant is a rounded pill: [alert-circle icon · message · close ✕]
 * in a flex row (8px padding + 8px gap), `radius/sm` (10) corners, border 0, an
 * `elevation/50` DROP shadow + a 14px backdrop blur.
 *
 * DS `Mod` axis → cx mods (§4 collision, "reuse cx names" chosen WITH the user):
 *   • Default  → base (no mod): dark-translucent `overlay/background-inverse` fill,
 *                `global/text-inverse` text (inverts with the fill per mode).
 *   • Positive → `mod="success"`  (bg `positive/background`)
 *   • Warning  → `mod="warning"`  (bg `warrning/background` — DS typo)
 *   • Danger   → `mod="error"`    (bg `danger/background`)
 * The three coloured mods share white `global/text-consistent` text. cx's stock
 * `primary` mod (blue, no DS equivalent) is left unexposed. Token reconciliation lives
 * in `src/theme/maps/toast.scss` (mods) + `src/theme/overrides/toast.scss` (base
 * colour, gap, 13px font, drop-only shadow, backdrop blur). See the §8 findings entry.
 *
 * §7 — the DS component's `showIcon` / `showClear` booleans are Figma layer-visibility
 * (§7), NOT props: the icon + close ✕ are always rendered (the DS default). Dropped
 * WITH the user; the alert-circle glyph is the DS default and is overridable by
 * passing different children.
 *
 * §6 icons: the close ✕ reuses the already-registered DS `close` glyph; the leading
 * info dot is the new DS `alert-circle` glyph (`src/icons/alert-circle.tsx`), the same
 * on every mod (render is truth).
 *
 * ⚠️ MANDATORY STATES (pitfalls P6): the DS Toast node specs NO hover/focus for its one
 * interactive sub-element, the close ✕. Applied the a11y defaults anyway — a neutral
 * opacity hover + the `--cx-theme-focus-box-shadow` focus-visible ring. Flagged to the
 * user + routed to the UI designer (Marko Sikirica). Toast itself is a transient
 * surface with no hover/active/disabled states (correct — it is not a control).
 *
 * cx `Toast` is an overlay: it portals into a fixed "toaster" and auto-dismisses on
 * `timeout`. Because `visible` is a binding, cx's own `dismiss()` resets the bound
 * flag to false, so the live triggers below are freely re-fireable. The static
 * swatches use `inline` (render in document flow, not portaled) + `animate={false}`
 * so all four mods are visible at once — matching the Figma spec sheet.
 */
const { $local } = createModel<{
    $local: {
        defaultOpen: boolean;
        successOpen: boolean;
        warningOpen: boolean;
        errorOpen: boolean;
    };
}>();

/** cx invokes native-element handlers with `(event, instance)` — same as widgets. */
type ToastCloseHandler = (
    e: unknown,
    instance: { store: { set: (accessor: unknown, value: unknown) => void } },
) => void;

/**
 * The three toast children — leading alert-circle, the message, and the close ✕.
 * Shared by the static swatches and the live toasts.
 *
 * When `onClose` is passed (live), the ✕ is a `<div role="button">` control
 * (tabIndex + Enter/Space + a11y hover/focus — house style avoids a raw `<button>`)
 * that dismisses by clearing the bound `visible` flag. Without it (static), the ✕ is
 * a decorative, non-focusable glyph — the inline swatch has no overlay to dismiss.
 */
const toastBody = (text: string, onClose?: ToastCloseHandler) => [
    <Icon name="alert-circle" class="size-4 shrink-0" />,
    <span class="whitespace-nowrap">{text}</span>,
    onClose ? (
        <div
            role="button"
            tabIndex={0}
            class="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-opacity hover:opacity-70 focus-visible:shadow-(--cx-theme-focus-box-shadow) focus-visible:outline-none"
            aria-label="Dismiss"
            onClick={onClose}
            onKeyDown={(e: KeyboardEvent, instance: Parameters<ToastCloseHandler>[1]) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClose(e, instance);
                }
            }}
        >
            <Icon name="close" class="size-4" />
        </div>
    ) : (
        <span class="inline-flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
            <Icon name="close" class="size-4" />
        </span>
    ),
];

export const ToastShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Toast</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf → CxJS <code>Toast</code>. A rounded pill —{" "}
                <code>alert-circle</code> icon, message, and close ✕ — with an{" "}
                <code>elevation/50</code> drop shadow, a 14px backdrop blur, and{" "}
                <code>radius/sm</code> (10px) corners. The DS <code>Mod</code> axis maps
                onto cx's <code>success</code> / <code>warning</code> / <code>error</code>{" "}
                mods; Default is the dark-translucent base.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold tracking-wide text-global-text-subtle uppercase">
                Mods — static (inline)
            </h2>
            <p class="text-sm text-global-text-subtle">
                All four DS variants at once, rendered inline (<code>inline</code>) so
                they sit in the page rather than the fixed toaster. Default is the
                translucent dark surface; the three coloured mods reconcile to the DS{" "}
                <code>positive</code> / <code>warrning</code> / <code>danger</code>{" "}
                backgrounds.
            </p>
            <div class="flex flex-col items-start gap-3">
                <Toast inline visible animate={false}>
                    {toastBody("Message")}
                </Toast>
                <Toast inline visible animate={false} mod="success">
                    {toastBody("Message")}
                </Toast>
                <Toast inline visible animate={false} mod="warning">
                    {toastBody("Message")}
                </Toast>
                <Toast inline visible animate={false} mod="error">
                    {toastBody("Message")}
                </Toast>
            </div>
        </section>

        <PrivateStore>
            <section class="flex flex-col gap-3">
                <h2 class="text-xs font-semibold tracking-wide text-global-text-subtle uppercase">
                    Live — trigger
                </h2>
                <p class="text-sm text-global-text-subtle">
                    Fire a real toast: it scales into the top-center toaster and
                    auto-dismisses after 4s (or click the ✕). Because <code>visible</code>{" "}
                    is bound, each trigger is re-fireable.
                </p>
                <div class="flex flex-wrap gap-2">
                    <Button
                        text="Default"
                        onClick={(_e, { store }) => store.set($local.defaultOpen, true)}
                    />
                    <Button
                        text="Positive"
                        onClick={(_e, { store }) => store.set($local.successOpen, true)}
                    />
                    <Button
                        text="Warning"
                        onClick={(_e, { store }) => store.set($local.warningOpen, true)}
                    />
                    <Button
                        text="Danger"
                        onClick={(_e, { store }) => store.set($local.errorOpen, true)}
                    />
                </div>

                <Toast visible={$local.defaultOpen} timeout={4000}>
                    {toastBody("Message", (_e, { store }) =>
                        store.set($local.defaultOpen, false),
                    )}
                </Toast>
                <Toast visible={$local.successOpen} mod="success" timeout={4000}>
                    {toastBody("Message", (_e, { store }) =>
                        store.set($local.successOpen, false),
                    )}
                </Toast>
                <Toast visible={$local.warningOpen} mod="warning" timeout={4000}>
                    {toastBody("Message", (_e, { store }) =>
                        store.set($local.warningOpen, false),
                    )}
                </Toast>
                <Toast visible={$local.errorOpen} mod="error" timeout={4000}>
                    {toastBody("Message", (_e, { store }) =>
                        store.set($local.errorOpen, false),
                    )}
                </Toast>
            </section>
        </PrivateStore>
    </div>
));
