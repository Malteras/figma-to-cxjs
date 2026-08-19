import { createFunctionalComponent, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../components/breadcrumbs";
import { socket } from "../sockets";
import { Placeholder } from "./placeholder";

/**
 * **Devices** — the device list screen at `~/devices`.
 *
 * The body is still a stand-in; #33 builds the real list. What is real here is the shape
 * of a screen file: two pieces, each tagged with the name of the hole in the frame it
 * belongs in (`putInto`, see `../sockets.ts`). The frame is handed nothing and knows
 * nothing about this file. The trail carries its tag here; the stand-in body carries its
 * own (`./placeholder.tsx`).
 *
 * ## The trail
 *
 * One crumb, reading just "Devices" — the plainest of the three shapes the design uses,
 * and the one every top-level screen gets. It is a fixed list rather than something
 * worked out at runtime because this file only ever renders at one address: the address
 * chose the file (`../routes.tsx`), so the trail is already a consequence of the
 * address. No click is involved and nothing is read back out of the store.
 *
 * No back arrow: there is nowhere above a top-level screen to go. The trail only grows an
 * arrow on a screen you drilled into — `./device.tsx`, which passes `onBack` where this
 * one passes nothing.
 */
export const DevicesPage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs putInto={socket.breadcrumb} items={[{ text: "Devices" }]} />

        <Placeholder
            title="Devices"
            note="This screen has not been built yet — see #33."
        />
    </PureContainer>
));
