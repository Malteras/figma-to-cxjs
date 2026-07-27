import { ClassProp } from "cx/src/core";
// BooleanProp/NumberProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`:
// `cx/widgets` (Toast) resolves to `cx/build/*`, so its `visible` / `timeout` props
// expect the build copy of these types. The `src` copy is a nominally distinct type
// and fails to assign (ClassProp is structurally simple, so it doesn't hit this).
import { BooleanProp, ChildNode, NumberProp } from "cx/ui";

/**
 * Types for the catalog **Alert** — the Telco DS "Alert" set (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, section `273:593` → frame `275:69` "Alerts",
 * variants `Mod = Danger | Warning | Positive`).
 *
 * **Extends the cx `Toast` overlay** (DECIDED WITH THE USER): the Alert is a
 * `createFunctionalComponent` that renders its DS banner content inside a
 * `<Toast styled={false}>`. That reuses the overlay machinery — the top-center
 * portal ("toaster"), the enter/leave transition, `timeout` auto-dismiss, and the
 * re-fireable `visible` binding — while `styled={false}` strips the `.cxb-toast`
 * pill chrome so ONLY the DS Alert styling (`index.scss`) shows. There is no cx
 * inline-banner widget; `Toast` is the closest overlay and the DS sibling.
 *
 * Because `createFunctionalComponent` reserves `visible` (it gates the wrapper),
 * the overlay trigger binding is exposed as **`open`** and forwarded to the inner
 * `Toast`'s `visible` — so the ✕ / `timeout` dismiss resets the bound flag and each
 * trigger is re-fireable, exactly like a cx Toast.
 *
 * §7 drops (Figma authoring artifacts, not props):
 *  - `showIcon` / `showTitle` / `showText` — layer-visibility booleans. Content-prop
 *    presence is the signal: pass `title` / `text` to show each, omit to hide.
 *    `icon` defaults to the DS `alert-circle` glyph and is overridable.
 *  - `showClose` — modelled as the behaviour it implies: the ✕ renders only when an
 *    `onClose` handler is given (dismiss is consumer intent, §7).
 */
export type AlertMod = "danger" | "warning" | "positive";

/**
 * cx invokes native-element handlers with `(event, instance)`. The ✕ forwards both
 * so a consumer can clear the bound `open` flag off `instance.store`. `instance` is
 * `any` (not `unknown`) so a consumer may type it — e.g. destructure `{ store }` —
 * without a contravariance error; cx's store typing isn't worth threading here.
 */
export type AlertCloseHandler = (e: unknown, instance: any) => void;

export interface AlertProps {
    /** DS `Mod` variant — the banner's semantic colour. Default `"danger"`. */
    mod?: AlertMod;
    /** bold heading line (DS "Title"). Omit to hide the title (§7). */
    title?: string;
    /** body copy (DS "Body Text"). Omit to hide the message (§7). */
    text?: string;
    /** leading glyph. Defaults to the DS `alert-circle`; pass to override. */
    icon?: ChildNode;
    /** when given, the trailing close ✕ renders and calls this on click / Enter / Space. */
    onClose?: AlertCloseHandler;
    /**
     * Overlay visibility — forwarded to the inner `Toast`'s `visible`. Use a store
     * binding for a live, dismissible/re-fireable alert; pass `true` for a static
     * (usually `inline`) swatch. Default closed.
     */
    open?: BooleanProp;
    /**
     * Render in document flow instead of portaling to the top-center toaster. `true`
     * for static preview swatches; omit for the standard top-mid overlay.
     */
    inline?: boolean;
    /** auto-dismiss after N ms (forwarded to `Toast`). Omit to persist until the ✕. */
    timeout?: NumberProp;
    /** toaster placement — `top` (default, top-center) / `right` / `bottom` / `left`. */
    placement?: string;
    /** extra class on the alert root */
    className?: ClassProp;
}
