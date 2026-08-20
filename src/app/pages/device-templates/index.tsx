import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **Device Templates** — the templates list at `~/resource-modeling/device-templates`.
 *
 * The body is a stand-in; #34 builds the real list. The file exists now to prove the
 * second of the trail's shapes, alongside `../devices/`.
 *
 * ## The trail
 *
 * Still ONE crumb, but written in two weights: the section it lives under in the lighter
 * of the two, a dash, then the screen's own name in the heavier — "Resource modeling -
 * Device Templates". The design draws that as regular against medium (400 against 500),
 * not against a true bold, and the design wins; #42 calls it "bold", which is the
 * ticket's shorthand for "the heavier one".
 *
 * It is a single breadcrumb item carrying a `title`, not two items. Two items would draw
 * the design's `/` separator between them and turn the section into something you can
 * click, and the design does neither. (The catalog's own header uses this same shape,
 * from the design's frame `1928:3149`.)
 *
 * ## Three strings that agree without being one
 *
 * The sidebar row, this screen's title and the address (`device-templates`) all say
 * "Device Templates" — but they are three separate strings in three separate files, and
 * none is generated from another. Deriving this title from the address would look tidy
 * and would rename the sidebar row the next time the address moved.
 *
 * They only recently agreed. The design labels the sidebar row "Device" and this screen
 * "Device Templates"; the user judged that a design-file error, so the sidebar was
 * brought into line (see the note in `../navigation.tsx`, which is where the departure
 * from the design is recorded).
 */
export const DeviceTemplatesPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ title: "Resource modeling", text: "Device Templates" }]}
        />

        <Placeholder
            title="Device Templates"
            note="This screen has not been built yet — see #34."
        />
    </PureContainer>
));
