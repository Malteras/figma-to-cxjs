import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **VPN IDs** — the screen at `~/resource-modeling/vpn-ids`.
 *
 * The odd one out: every other unbuilt screen is waiting on a build ticket, and this one
 * is waiting on a **design that does not exist**. The DS gives it a sidebar row and then
 * draws nothing anywhere — no frame, no list, no empty state (#35).
 *
 * So it says that, in as many words, rather than borrowing another screen's layout or
 * showing a blank pane that reads as a bug. Nothing here is invented; when the design
 * arrives, the whole body is replaced rather than corrected.
 *
 * **The sidebar row stays.** Dropping a row whose screen has no design would quietly
 * make the navigation disagree with the design file, and the disagreement would be
 * invisible — a missing row looks like a row that was never drawn. Keeping it means
 * anyone comparing the two finds this screen and the gap it stands for.
 *
 * ## The trail
 *
 * One crumb in two weights — the section in the lighter, this screen's name in the
 * heavier: "Resource modeling - VPN IDs". Same shape as its sibling
 * (`./device-templates.tsx`), because both live under the sidebar's one collapsible
 * group. A single item carrying a `title`, not two items: two would draw the design's
 * `/` separator and make the section clickable, and the section is not a screen.
 */
export const VpnIdsPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ title: "Resource modeling", text: "VPN IDs" }]}
        />

        <Placeholder
            title="VPN IDs"
            note="There is no design for this screen yet — the design system gives it a sidebar row and draws nothing else. See #35."
        />
    </PureContainer>
));
