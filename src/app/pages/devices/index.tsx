import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { Placeholder } from "../../../components/placeholder";
import { contentName } from "../../content-names";
import { DevicesPageController } from "./controller";

/**
 * **Devices** — the device list screen at `~/devices`.
 *
 * The body is still a stand-in; #33 builds the real list. What is real here is the shape
 * of a screen file: two pieces, each tagged with the name of the spot in the frame it
 * belongs in (`putInto`, see `../../content-names.ts`). The frame is handed nothing and knows
 * nothing about this file. The trail carries its tag here; the stand-in body carries its
 * own (`../../../components/placeholder`).
 *
 * ## One folder holds this screen and the screen below it
 *
 * `~/devices/:deviceId` lives in `./[deviceId]/` — a folder inside this one, named after
 * the piece of the address it matches, because its address is inside this one. Folder
 * depth follows address depth and the folder names spell the address out, so a screen is
 * found by walking the address rather than by knowing which file somebody named it after.
 * Each screen keeps its own markup, controller and model; the nesting says they are
 * related, not that they share state.
 *
 * ## The trail
 *
 * One crumb, reading just "Devices" — the plainest of the three shapes the design uses,
 * and the one every top-level screen gets. It is a fixed list rather than something
 * worked out at runtime because this file only ever renders at one address: the address
 * chose the file (`../../routes.tsx`), so the trail is already a consequence of the
 * address. No click is involved and nothing is read back out of the store.
 *
 * No back arrow: there is nowhere above a top-level screen to go. The trail only grows an
 * arrow on a screen you drilled into — `./[deviceId]/index.tsx`, which passes `onBack`
 * where this one passes nothing.
 */
export const DevicesPage = createFunctionalComponent(() => (
    <PureContainer controller={DevicesPageController}>
        <Breadcrumbs putInto={contentName.breadcrumb} items={[{ text: "Devices" }]} />

        <Placeholder
            title="Devices"
            note="This screen has not been built yet — see #33."
        />
    </PureContainer>
));
