import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import {
    Accordion,
    AccordionItem,
    AccordionTailwind,
    AccordionTailwindItem,
} from "../../components/accordion";
import { Section } from "../../components/section";

/**
 * Showcase entry for the catalog **Accordion** — the DS "Accordion" (node
 * `1244:2676`) + "Accordion Item" (`683:1642`), classified kind-3 (no CxJS widget
 * covers an accordion). The DS `Closed` / `Expanded` variants are interaction
 * states, not props, so they are demonstrated live (click a header to expand);
 * items expand independently. The body is an open `children` slot — the DS frame
 * shows plain text and tag rows, so here we pass a paragraph, a list, and a row
 * of Buttons to prove the slot holds arbitrary widgets.
 *
 * Each demo block is the catalog `Section` (components/section) — the heading IS
 * the section title, so the page carries no hand-rolled box styling.
 */
export const AccordionShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Accordion</h1>
            <p class="text-sm text-global-text-subtle">
                Catalog component (accordion) → vertical stack of independent item
                cards, each a clickable header + a collapsible body with an open
                content slot. No CxJS widget covers an accordion.
            </p>
        </header>

        <Section title="Accordion">
            <Accordion>
                <AccordionItem text="What is included in the plan?">
                    <p class="text-sm text-global-text">
                        Answer the frequently asked question in a simple sentence, a
                        longish paragraph, or even in a list.
                    </p>
                </AccordionItem>
                <AccordionItem text="Which devices are supported?">
                    <ul class="flex flex-col gap-1 text-sm text-global-text list-disc pl-5">
                        <li>Mobile (iOS and Android)</li>
                        <li>Tablet</li>
                        <li>Desktop browser</li>
                    </ul>
                </AccordionItem>
                <AccordionItem text="How do I get help?">
                    <div class="flex flex-wrap gap-3">
                        <Button mod="primary" text="Contact support" />
                        <Button mod="hollow" text="Read the docs" />
                    </div>
                </AccordionItem>
            </Accordion>
        </Section>

        <Section title="Accordion — Tailwind-only (no SCSS)">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    Same component, styled entirely with Tailwind v4 utilities (zero
                    SCSS file): reactive open state, chevron rotation, focus ring,
                    and DS motion tokens all expressed as utilities/variants.
                </p>
                <AccordionTailwind>
                    <AccordionTailwindItem text="What is included in the plan?">
                        <p class="text-sm text-global-text">
                            Answer the frequently asked question in a simple
                            sentence, a longish paragraph, or even in a list.
                        </p>
                    </AccordionTailwindItem>
                    <AccordionTailwindItem text="Which devices are supported?">
                        <ul class="flex flex-col gap-1 text-sm text-global-text list-disc pl-5">
                            <li>Mobile (iOS and Android)</li>
                            <li>Tablet</li>
                            <li>Desktop browser</li>
                        </ul>
                    </AccordionTailwindItem>
                    <AccordionTailwindItem text="How do I get help?">
                        <div class="flex flex-wrap gap-3">
                            <Button mod="primary" text="Contact support" />
                            <Button mod="hollow" text="Read the docs" />
                        </div>
                    </AccordionTailwindItem>
                </AccordionTailwind>
            </div>
        </Section>
    </div>
));
