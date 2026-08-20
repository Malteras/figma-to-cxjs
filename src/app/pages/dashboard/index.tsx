import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";

/**
 * **Dashboard** — the screen at `~/dashboard`, and the one the app opens on.
 *
 * The body is a stand-in; #32 builds the real dashboard. The trail is the plain
 * one-crumb shape every top-level screen gets, written out as a fixed list because this
 * file only ever renders at one address (`../../routes.tsx`) — the address chose the file,
 * so the trail is already settled and nothing has to be read back out of the store.
 *
 * This is also where an unrecognised address lands: the catch-all redirect in
 * `../index.tsx` sends both the bare `~/` and anything it does not know here. So this
 * screen is seen more than its own sidebar row is clicked, which is the reason it is not
 * left as the one screen without a trail of its own.
 */
export const DashboardPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ text: "Dashboard" }]}
        />

        <Placeholder
            title="Dashboard"
            note="This screen has not been built yet — see #32."
        />
    </PureContainer>
));
