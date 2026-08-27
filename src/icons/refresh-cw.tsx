/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Refresh cw** glyph — the two chasing arrows on the table action bar's refresh
 * button.
 *
 * A NEW registration (cx ships no `refresh-cw` glyph), so this REGISTERS rather than
 * overrides — it reaches only call sites that ask for it by name. No cx widget renders
 * `refresh-cw` internally, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Refresh cw" (node `43:3193`, 16×16 Feather),
 * read off the Table Actions node `318:2219` where the refresh button instantiates it.
 * The DS also ships a single-arrow "Rotate cw" (`43:3201`) — this is NOT that one: the
 * drawn glyph has two arrow heads, one top-right and one bottom-left. The export already
 * sits on the 16 grid (0.67 … 15.33), so nothing is re-based here. `stroke` →
 * `currentColor` (follows the button's text colour + light/dark); `stroke-width: 1.6`
 * kept verbatim, matching the DS Feather set.
 */
Icon.register("refresh-cw", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M11.3333 6.66667H15.3333V2.66667M15.3333 6.66667L12.24 3.76C11.5235 3.04314 10.6371 2.51947 9.66346 2.23785C8.68984 1.95623 7.66074 1.92583 6.67219 2.14951C5.68364 2.37318 4.76787 2.84362 4.01031 3.51695C3.25276 4.19027 2.67811 5.04452 2.34 6M4.66667 9.33333H0.666667V13.3333M0.666667 9.33333L3.76 12.24C4.4765 12.9569 5.36292 13.4805 6.33654 13.7622C7.31016 14.0438 8.33926 14.0742 9.32781 13.8505C10.3164 13.6268 11.2321 13.1564 11.9897 12.4831C12.7472 11.8097 13.3219 10.9555 13.66 10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
