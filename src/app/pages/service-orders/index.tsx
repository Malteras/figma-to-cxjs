import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **Service Orders** — the screen at `~/service-orders`.
 *
 * The body is a stand-in; #38 builds the real one. The trail is the plain one-crumb
 * shape, reading just "Service Orders".
 *
 * The sidebar heading above this row, "Service Management", is a label over a group of
 * rows rather than a screen, so it stays out of the trail — same call as
 * `./executions.tsx`, written up there.
 *
 * This is the frame the clickable prototype opens on, so it is the one most likely to be
 * compared against the design while it is still a stand-in.
 */
export const ServiceOrdersPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ text: "Service Orders" }]}
        />

        <Placeholder
            title="Service Orders"
            note="This screen has not been built yet — see #38."
        />
    </PureContainer>
));
