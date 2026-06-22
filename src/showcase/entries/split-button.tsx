import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { SplitButton } from "../../components/split-button";

/**
 * Showcase entry for the catalog **Split Button** — the DS "Floating Button"
 * (node `818:1865`), classified kind-3 (no CxJS widget covers a split button).
 * The four DS "States" are interaction states, not props, so they are
 * demonstrated live (hover the two halves; click the chevron to open), not
 * recreated as a static grid. The dropdown contents are consumer-supplied (an
 * open `children` slot) — the DS frame never defines them; here we pass a few
 * `mod="hollow"` Button rows.
 */
export const SplitButtonShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Split Button</h1>
            <p class="text-sm text-global-text-subtle">
                Catalog component (split button) → floating card + two{" "}
                <code class="font-mono">mod="subtle"</code> Buttons + a CxJS{" "}
                <code class="font-mono">Dropdown</code> with an open content slot.
                No CxJS widget covers a split button.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Split button
            </h2>
            <div class="flex flex-wrap items-start gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <SplitButton
                    text="Split Button"
                    icon="search"
                    onClick={() => alert("Primary action")}
                >
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        icon="search"
                        text="First action"
                    />
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        text="Second action"
                    />
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        text="Third action"
                    />
                </SplitButton>
            </div>
        </section>
    </div>
));
