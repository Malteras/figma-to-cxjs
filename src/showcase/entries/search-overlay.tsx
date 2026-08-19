import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { PrivateStore } from "cx/widgets";

import { SearchButton } from "../../components/search-button";
import { SearchOverlay } from "../../components/search-overlay";
import { Section } from "../../components/section";

/**
 * Showcase entry for the Telco DS **Spotlight Modal** (`2452:12843`) — the panel the
 * header's search button opens. Mapped as a kind-3 catalog component composing a cx
 * `Window` with no header (see `components/search-overlay/model.ts`).
 *
 * There is one section, and it is live, because a floating panel drawn flat on a page
 * would be a picture of the thing rather than the thing: the whole point of this
 * component is that it frosts what is behind it, takes the cursor on the way in, and
 * gets out of the way on Escape or a click.
 *
 * 🛑 **Three things the design does not say**, none of them invented here and all routed
 * to the UI designer: where the panel sits over a page, how wide it is (the reusable
 * copy says 375, the drawn copy says 535), and what results look like — the lower
 * two-thirds is a blank region the design never filled in, and there is no data to
 * search here anyway.
 *
 * 🛑 **The search row has only one state drawn** — empty and at rest. The focus ring and
 * the hover fill are supplied per the mandatory-states rule and reported. The `Clear`
 * and close buttons need no flag: they are DS Buttons on the reconciled "Subtle"
 * styling, so their states come from the themed widget.
 */
const { $local } = createModel<{
    $local: {
        /** open/closed for the panel */
        searchOpen: boolean;
        /** what has been typed into it */
        searchQuery: string;
    };
}>();

export const SearchOverlayShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">
                Spotlight Modal
            </h1>
            <p class="text-sm text-global-text-subtle">
                The panel the header's search button opens — a cx <code>Window</code>{" "}
                with its title bar suppressed, floating in the middle of the page on the
                same translucent, frosted surface every other overlay in this app uses.
                A bare search strip across the top, a hairline, and a blank region below
                it where results would go.
            </p>
        </header>

        <Section title="Live">
            <PrivateStore>
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        Press the button to open it. The cursor lands in the field
                        straight away; Escape, a click anywhere outside, or the ✕ closes
                        it, and <code>Clear</code> empties the field. Typing does
                        nothing else — there is no data to search here, and results are
                        out of scope.
                    </p>
                    <SearchButton
                        onClick={(_e, { store }) => {
                            store.set($local.searchOpen, true);
                        }}
                    />
                    <SearchOverlay
                        open={$local.searchOpen}
                        query={$local.searchQuery}
                    />
                </div>
            </PrivateStore>
        </Section>
    </div>
));
