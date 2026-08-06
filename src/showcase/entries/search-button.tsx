import { createModel } from "cx/data";
import { createFunctionalComponent, tpl, truthy } from "cx/ui";
import { PrivateStore } from "cx/widgets";

import { SearchButton } from "../../components/search-button";
import { Section } from "../../components/section";

/**
 * Showcase entry for the Telco DS **Spotlight** — the App Layout header's search button
 * (master `2452:12650`, placed as `2452:12711`). Mapped as a kind-3 catalog component
 * wrapping a plain cx `Button` (see `components/search-button/model.ts`).
 *
 * The nav label and the heading keep the Figma name "Spotlight"; the code artifacts are
 * named `search-button` / `SearchButton`, after the widget actually used. That swap was
 * agreed with the user before implementation (issue #21).
 *
 * Three sections: the **node as drawn**, the **hint as a prop** (the `⌘` character is
 * Mac-only, so a real app passes its platform's chord), and a **live press** proving the
 * click reaches the caller — which is the whole of the component's behaviour, since what
 * opens behind it is not in the DS.
 *
 * MANDATORY STATES (pitfalls P6): the Spotlight master is variant-less and draws only the
 * resting look, but the DS Button set ships Neutral in Idle, Hover, Active, Focus and
 * Disabled, and the base button map in `theme/maps/button.scss` already carries all five.
 * Hover, press and the focus ring therefore render correctly with no CSS here and no
 * designer flag — hover it, or Tab to it, to see them.
 */
const { $local } = createModel<{
    $local: {
        /** how many times the demo button has been pressed */
        pressCount: number;
    };
}>();

export const SearchButtonShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Spotlight</h1>
            <p class="text-sm text-global-text-subtle">
                The App Layout header's search affordance. It reads like a field, but the
                DS draws it as a button and nothing else — the master holds a single{" "}
                <code>Button</code> instance whose tokens match{" "}
                <code>Mod=Neutral, State=Idle</code> exactly, with no caret, no
                placeholder and no value. So it ships as a plain cx <code>Button</code>{" "}
                carrying the DS magnifier and a keyboard hint, and the code is named{" "}
                <code>SearchButton</code> after the widget rather than after the Figma
                label.
            </p>
        </header>

        <Section title="As the node draws it">
            <div class="flex flex-wrap items-center gap-6">
                <SearchButton />
            </div>
        </Section>

        <Section title="Hint">
            <div class="flex flex-col items-start gap-3">
                <p class="text-sm text-global-text-subtle">
                    <code>⌘</code> is Mac-only, so the hint is a prop — an app that knows
                    its platform passes the right chord.
                </p>
                <div class="flex flex-wrap items-center gap-6">
                    <SearchButton />
                    <SearchButton hint="Ctrl+K" />
                    <SearchButton hint="/" />
                </div>
            </div>
        </Section>

        <Section title="Live — the press reaches the caller">
            <PrivateStore>
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        What opens behind it is the caller's business — the DS defines the
                        closed affordance only, so the component just reports the press.
                    </p>
                    <div class="flex items-center gap-3">
                        <SearchButton
                            onClick={(e, { store }) => {
                                store.update(
                                    $local.pressCount,
                                    (count: number) => (count ?? 0) + 1,
                                );
                            }}
                        />
                        <span
                            class="text-sm text-global-text-subtle"
                            text={tpl($local.pressCount, "pressed {0} ×")}
                            visible={truthy($local.pressCount)}
                        />
                    </div>
                </div>
            </PrivateStore>
        </Section>
    </div>
));
