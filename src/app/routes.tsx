import { AppRoute } from "./model";
import { DevicePage } from "./pages/device";
import { DeviceTemplatesPage } from "./pages/device-templates";
import { DevicesPage } from "./pages/devices";
import { socket } from "./sockets";

/**
 * **The address table.** One flat list, one place — every address the product app
 * answers to, in order, with the screen it opens.
 *
 * Deliberately boring. Spec #31 chose readability over test coverage here: this repo
 * has no test runner, so the mapping has to be verifiable by reading it. If this list
 * ever stops being scannable at a glance, that is the signal to revisit the decision —
 * not to add cleverness.
 *
 * Two addresses are NOT in this list, because they are not app screens:
 *
 * - `~/catalog` and anything beneath it — the component catalog, matched one level up
 *   in `src/index.tsx`, before the app frame is reached at all.
 * - anything unrecognised — sent to the dashboard by the catch-all in `./index.tsx`,
 *   which also covers the bare `~/`.
 *
 * Order matters: the app renders the FIRST route that matches, so a more specific
 * address must come before a broader one.
 *
 * ## Nothing here is drawn where it sits
 *
 * A matched screen produces no markup at this point in the tree. Every piece of it is
 * tagged with the name of a hole the frame opened elsewhere (`./sockets.ts`), and the
 * frame draws it there. So each entry below either names a screen file that tags its own
 * pieces, or tags its one piece inline.
 *
 * Three entries are real screen files, one for each shape the crumb trail takes: Devices
 * (one plain crumb), Device Templates (one crumb in two weights) and one device (two
 * crumbs, with a back arrow). The first two came in with #42, to prove the holes; the
 * third with #44. The rest tag only a body and leave the trail alone — which is the other
 * half of the proof, since the top strip has to come out of that with no gap in it.
 *
 * These stubs are **not** the placeholder screens #45 is for. #45 gives each screen a
 * body that names it properly and a trail to match, moving every one of them into its
 * own file beside the two that are already there. They exist here only because the
 * sidebar (#43) cannot be looked at otherwise: a row whose address falls through to the
 * dashboard can never be seen to light up.
 */
export const appRoutes: AppRoute[] = [
    {
        path: "~/dashboard",
        content: (
            <div putInto={socket.body} class="p-10">
                Dashboard — placeholder, see #32.
            </div>
        ),
    },
    {
        path: "~/devices",
        content: <DevicesPage />,
    },
    {
        // One device's own screen — the only address here with a piece that changes.
        // There is deliberately no `~/devices/:deviceId/slots` beneath it: Details and
        // Slots are a switch on this one screen, not two destinations, and the switch
        // was kept out of the address (#44, decided 2026-08-18). See `./pages/device`.
        path: "~/devices/:deviceId",
        content: <DevicePage />,
    },
    {
        path: "~/resource-modeling/device-templates",
        content: <DeviceTemplatesPage />,
    },
    {
        path: "~/resource-modeling/vpn-ids",
        content: (
            <div putInto={socket.body} class="p-10">
                VPN IDs — no design yet, see #35.
            </div>
        ),
    },
    {
        path: "~/executions",
        content: (
            <div putInto={socket.body} class="p-10">
                Executions — placeholder, see #36.
            </div>
        ),
    },
    {
        path: "~/service-inventory",
        content: (
            <div putInto={socket.body} class="p-10">
                Service Inventory — placeholder, see #37.
            </div>
        ),
    },
    {
        path: "~/service-orders",
        content: (
            <div putInto={socket.body} class="p-10">
                Service Orders — placeholder, see #38.
            </div>
        ),
    },
];
