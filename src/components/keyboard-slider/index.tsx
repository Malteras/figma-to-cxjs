import { createFunctionalComponent } from "cx/ui";
import { Slider } from "cx/widgets";

import { KeyboardSliderProps, SliderBind } from "./model";

/**
 * Catalog **KeyboardSlider** — a thin accessibility wrapper over the CxJS
 * `Slider`. The cx widget is drag-only: its handle is focusable (`tabIndex`, and
 * it shows our theme focus ring) but `Slider.tsx` has **no `onKeyDown`**, so a
 * keyboard user can focus a handle and then do nothing with it — a WAI-ARIA
 * slider-pattern gap and a hole in the P6 a11y contract (a focus ring with no
 * keyboard operation is only half the story).
 *
 * This wrapper closes that gap without patching cx: it renders the `Slider`
 * inside an element that listens for `keydown`. When a slider handle is focused,
 * it nudges the bound value and writes it back to the store — the same store path
 * the handle drags — so drag and keyboard stay in sync:
 *
 *   ← / ↓  decrease by `step`      → / ↑  increase by `step`
 *   Shift + arrow  → ±`step`×10    (the coarse step, same as PageUp/PageDown)
 *   Home   → `min`                 End    → `max`
 *   PageDn → −`step`×10            PageUp → +`step`×10
 *
 * With `showValue`, a live numeric readout is rendered next to the slider
 * (Standard: the single value; Range: `from – to`).
 *
 * Standard slider: pass `value`. Range slider: pass `from`+`to` — the focused
 * handle (first = `from`, second = `to`) is the one that moves, and the value is
 * clamped so `from ≤ to`. Values are taken in the object-bind form
 * (`{ bind, defaultValue }`) because the handler needs the raw path to read/write
 * the store; a literal number would be read-only (can't move) and a typed
 * accessor hides the path.
 */
export const KeyboardSlider = createFunctionalComponent(
    ({
        value,
        from,
        to,
        step = 1,
        min = 0,
        max = 100,
        disabled,
        showValue,
        className,
    }: KeyboardSliderProps) => {
        const bigStep = step * 10;

        const onKeyDown = (e: any, instance: any) => {
            const active = document.activeElement as HTMLElement | null;
            if (!active || !active.classList.contains("cxe-slider-handle")) return;

            const block = active.closest(".cxb-slider");
            if (!block) return;
            const handles = [...block.querySelectorAll(".cxe-slider-handle")];
            const idx = handles.indexOf(active); // 0 = from/value, 1 = to

            const target: SliderBind | undefined = value ?? (idx === 0 ? from : to);
            if (!target?.bind) return;
            const path = target.bind;

            // Current value: the store, else derive from the handle position (covers
            // the first keypress, before any interaction has seeded the store).
            let cur: number | null = instance.store.get(path);
            if (cur == null) {
                const pct = parseFloat(active.style.left) || 0;
                cur = min + (pct / 100) * (max - min);
            }

            // Shift makes the arrow keys jump by the coarse step (×10).
            const arrowStep = e.shiftKey ? bigStep : step;
            let next: number;
            switch (e.key) {
                case "ArrowLeft":
                case "ArrowDown":
                    next = cur - arrowStep;
                    break;
                case "ArrowRight":
                case "ArrowUp":
                    next = cur + arrowStep;
                    break;
                case "Home":
                    next = min;
                    break;
                case "End":
                    next = max;
                    break;
                case "PageDown":
                    next = cur - bigStep;
                    break;
                case "PageUp":
                    next = cur + bigStep;
                    break;
                default:
                    return;
            }
            next = Math.max(min, Math.min(max, next));

            // Range: keep the moved handle on the correct side of the other one.
            if (from && to) {
                if (idx === 0) {
                    const hi = instance.store.get(to.bind);
                    if (hi != null && next > hi) next = hi;
                } else {
                    const lo = instance.store.get(from.bind);
                    if (lo != null && next < lo) next = lo;
                }
            }

            instance.store.set(path, next);
            e.preventDefault(); // stop the arrow keys from scrolling the page
        };

        // Live numeric readout bound to the same store path(s) the handle writes.
        const readout = showValue ? (
            <span
                class="text-xs text-global-text-subtle tabular-nums min-w-[3.5rem]"
                text={
                    value
                        ? { bind: value.bind }
                        : { tpl: `{${from?.bind}} – {${to?.bind}}` }
                }
            />
        ) : null;

        return (
            <div
                class="flex items-center gap-3"
                className={className}
                onKeyDown={onKeyDown}
            >
                <Slider
                    value={value}
                    from={from}
                    to={to}
                    step={step}
                    minValue={min}
                    maxValue={max}
                    disabled={disabled}
                />
                {readout}
            </div>
        );
    },
);
