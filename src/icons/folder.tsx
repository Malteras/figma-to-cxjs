/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Folder** glyph — the leading icon on a collapsible `NavGroup` header, where a
 * group stands for one Figma DS page holding several components.
 *
 * A NEW registration (cx ships no `folder` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Folder" (node `43:3021`, 16×16 Feather),
 * exported read-only. The export is a tight-crop 14.9333×13.6 box (the stroke-expanded
 * icon frame, which the node insets by 8.33% x / 12.5% y); re-based onto cx's 16-grid
 * with per-axis Figma inset offsets (x +0.5333, y +1.2), which lands the tab notch and
 * both edges exactly on the canonical Feather grid — §6 icon rule: offset re-plots a
 * designer vector without distorting it. `stroke` → `currentColor` (follows the nav
 * row's text colour + light/dark); `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("folder", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M14.6667 12.6667C14.6667 13.0203 14.5262 13.3594 14.2761 13.6095C14.0261 13.8595 13.6869 14 13.3333 14H2.6667C2.313 14 1.9739 13.8595 1.7238 13.6095C1.4738 13.3594 1.3333 13.0203 1.3333 12.6667V3.3333C1.3333 2.9797 1.4738 2.6406 1.7238 2.3905C1.9739 2.1405 2.313 2 2.6667 2H6L7.3333 4H13.3333C13.6869 4 14.0261 4.1405 14.2761 4.3905C14.5262 4.6406 14.6667 4.9797 14.6667 5.3333V12.6667Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
