import { ClassProp } from "cx/src/core";

/**
 * A cx **object-form binding** with an optional seeded default —
 * `{ bind: "$local.volume", defaultValue: 40 }`. The keyboard handler needs the
 * raw `bind` path string to read/write the store, so `KeyboardSlider` takes the
 * value(s) in this explicit form (not a typed accessor, which hides the path).
 */
export interface SliderBind {
    /** store path the handle reads/writes, e.g. `"$local.volume"` */
    bind: string;
    /** value shown before the first interaction seeds the store */
    defaultValue?: number;
}

/**
 * Props for the catalog **KeyboardSlider** — a thin a11y wrapper over the CxJS
 * `Slider`. Mirrors the Slider's binding surface: `value` for a Standard slider
 * (one handle) OR `from`+`to` for a Range slider (two handles). `step`/`min`/`max`
 * drive both the arrow-key increments and the underlying Slider's rounding/bounds.
 */
export interface KeyboardSliderProps {
    /** Standard slider — two-way bind for the single handle. */
    value?: SliderBind;
    /** Range slider — two-way bind for the low handle. */
    from?: SliderBind;
    /** Range slider — two-way bind for the high handle. */
    to?: SliderBind;
    /** Arrow-key increment, and the Slider's rounding step. Default `1`. */
    step?: number;
    /** Minimum value. Default `0`. */
    min?: number;
    /** Maximum value. Default `100`. */
    max?: number;
    /** Disable interaction (mouse + keyboard); the handle drops out of the tab order. */
    disabled?: boolean;
    /** Render a live numeric readout next to the slider (Standard: `value`; Range: `from – to`). */
    showValue?: boolean;
    /** Extra class forwarded to the wrapping element. */
    className?: ClassProp;
}
