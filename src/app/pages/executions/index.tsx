import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **Executions** — the workflow executions list at `~/executions`.
 *
 * The body is a stand-in; #36 builds the real list. The trail is the plain one-crumb
 * shape, reading just "Executions".
 *
 * **"Workflows" does not go in the trail.** The sidebar puts this row under a heading of
 * that name, but that heading is a label over a group of rows — not a screen, not an
 * address, and nothing you can click. The two-weight trail is for the one part of the
 * navigation that really is a level you sit inside, Resource modeling
 * (`./device-templates.tsx`, `./vpn-ids.tsx`); copying it here would invent a parent
 * screen that does not exist.
 *
 * The sidebar row for this screen stays lit when the address continues past it (a single
 * execution's own screen), which is set on the row itself in `../navigation.tsx`. There
 * is no route for that deeper address yet.
 */
export const ExecutionsPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ text: "Executions" }]}
        />

        <Placeholder
            title="Executions"
            note="This screen has not been built yet — see #36."
        />
    </PureContainer>
));
