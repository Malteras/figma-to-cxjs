/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Bell** glyph — the App Layout header's notifications button.
 *
 * A NEW registration (cx ships no `bell` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Bell" (node `43:2855`, 16×16 Feather),
 * exported read-only. The export is a tight-crop 13.6×14.931 box (the stroke-expanded
 * icon frame, which the node insets by 12.5% left/right and 8.33% top/bottom); re-based
 * onto cx's 16-grid by offsetting +1.2 on x and +0.5333 on y — §6 icon rule: offset
 * re-plots a designer vector without distorting it. `stroke` → `currentColor` (follows
 * the button's text colour + light/dark); `stroke-width: 1.6` matches the DS Feather
 * set.
 */
Icon.register("bell", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M9.1534 14C9.0362 14.202 8.868 14.3697 8.6656 14.4863C8.4631 14.6029 8.2336 14.6643 8.0001 14.6643C7.7665 14.6643 7.537 14.6029 7.3346 14.4863C7.1322 14.3697 6.9639 14.202 6.8467 14M12.0001 5.3333C12.0001 4.2725 11.5786 3.2551 10.8285 2.5049C10.0783 1.7548 9.0609 1.3333 8.0001 1.3333C6.9392 1.3333 5.9218 1.7548 5.1716 2.5049C4.4215 3.2551 4.0001 4.2725 4.0001 5.3333C4.0001 10 2.0001 11.3333 2.0001 11.3333H14.0001C14.0001 11.3333 12.0001 10 12.0001 5.3333Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
