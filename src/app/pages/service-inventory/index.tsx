import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **Service Inventory** — the screen at `~/service-inventory`.
 *
 * The body is a stand-in; #37 builds the real one. The trail is the plain one-crumb
 * shape, reading just "Service Inventory".
 *
 * The sidebar heading above this row, "Service Management", is a label over a group of
 * rows rather than a screen, so it stays out of the trail — same call as
 * `./executions.tsx`, written up there.
 */
export const ServiceInventoryPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ text: "Service Inventory" }]}
        />

        <Placeholder
            title="Service Inventory"
            note="This screen has not been built yet — see #37."
        />
    </PureContainer>
));
