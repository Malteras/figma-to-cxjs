import { createFunctionalComponent } from "cx/ui";

import { LabelValuePairProps } from "./model";

/**
 * **A small grey label with its value** — one named piece of information.
 *
 * Figma calls this "Labeled Container" (`14337db2cc10…`, seen in place on the device
 * screen at `781:2505`). It appears twice on that one screen in two different shapes,
 * which is why both live behind one name here:
 *
 * - **`vertical`** — the three pieces under the device's title: Location, Management IP
 *   and Status side by side, each with its label sitting on top of its value.
 * - **`horizontal`** — the nine rows in the Details tab: label on the left, value on the
 *   right, all nine values starting at the same x.
 *
 * ## The design system only draws the vertical one
 *
 * The nine Details rows are not Labeled Containers in Figma — they are bare `Label`
 * pieces in one column and bare value pieces in another (`1865:2412`). So `horizontal`
 * is ours, not the DS's. It exists because the thing on screen IS a label with its
 * value, and anyone building those rows will look for this component; without the prop
 * they would hand-roll a grid instead and the same idea would live in the codebase twice
 * under one name and no name.
 *
 * ## `horizontal` needs a two-column grid around it
 *
 * Nine values cannot line up on one edge unless something shared decides where that edge
 * is — you cannot align across siblings. So the parent supplies
 * `grid grid-cols-[auto_auto]` and each pair spans both columns and borrows them
 * (`grid-cols-subgrid`), putting its label in the first and its value in the second. The
 * pair does not make its own columns; it joins the ones already there.
 *
 * That requirement is real but it is not this component's invention — any aligned list of
 * label/value rows has it. Used on its own, `horizontal` still renders; the values just
 * start wherever each label ends.
 *
 * ## CxJS ships a `LabeledContainer` and it is the wrong tool
 *
 * It exists, but it draws nothing by itself: it hands back a label and a content piece
 * separately and needs a form layout widget around it to place them. That widget
 * (`LabelsTopLayout`) builds an HTML table, and its spacing is fixed at 3/5/10/15/20
 * pixels — cx's stock numbers, never remapped in this repo — while the gap the design
 * draws between the three vertical pairs is 32px, so nothing on that list reaches it and
 * the spacing would have to be overridden back out. It also carries `disabled` and the
 * required-field asterisk, because it is built for input boxes; these are read-only text.
 *
 * ## Not in the catalog's showcase yet
 *
 * There is no showcase entry for it. A catalog entry is its own piece of work — full node
 * inspection, the whole variant set, a demo page — and this was lifted out of the device
 * screen to be findable, not to claim it is finished. Worth a ticket.
 */
export const LabelValuePair = createFunctionalComponent(
    ({ label, direction, children }: LabelValuePairProps) => (
        <div
            class={{
                // Horizontal joins the parent grid's two columns; vertical stacks.
                "col-span-2 grid grid-cols-subgrid items-baseline":
                    direction == "horizontal",
                "flex flex-col items-start": direction != "horizontal",
            }}
        >
            <div
                class={{
                    "text-body-md text-global-text-subtle": true,
                    // Sits the label on the value's text baseline across a row.
                    "py-0.5": direction == "horizontal",
                }}
                text={label}
            />
            {/*
                The value's own look lives here, not at each call site: body text in
                the ordinary text colour, on the same half-step padding as a
                horizontal label so the two sit on one baseline. Text values inherit
                it; a `Tag` handed in as the value paints over the font and colour and
                keeps only the padding.
            */}
            <div class="flex items-start gap-1 py-0.5 text-body-md text-global-text">
                {children}
            </div>
        </div>
    ),
);
