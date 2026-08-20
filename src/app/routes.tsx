import { AppRoute } from "./model";
import { DashboardPage } from "./pages/dashboard";
import { DeviceTemplatesPage } from "./pages/device-templates";
import { DevicesPage } from "./pages/devices";
import { DevicePage } from "./pages/devices/[deviceId]";
import { ExecutionsPage } from "./pages/executions";
import { ServiceInventoryPage } from "./pages/service-inventory";
import { ServiceOrdersPage } from "./pages/service-orders";
import { VpnIdsPage } from "./pages/vpn-ids";

/**
 * **The address table.** One flat list, one place — every address the product app
 * answers to, in order, with the screen it opens.
 *
 * Deliberately boring. Spec #31 chose readability over test coverage here: this repo
 * has no test runner, so the mapping has to be verifiable by reading it. If this list
 * ever stops being scannable at a glance, that is the signal to revisit the decision —
 * not to add cleverness. Every entry is now one address and one screen name, nothing
 * else; #45 moved the last of the inline stubs out into files so the list stayed that
 * shape as it filled up.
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
 * tagged with the name of a spot the frame opened elsewhere (`./content-names.ts`), and the
 * frame draws it there. So each entry below names a screen file, and that file tags its
 * own pieces.
 *
 * Adding a screen is a file and a line here — the frame is not touched, and neither is
 * anything else. That was the point of the spots (#42) and it is what #45 exercised
 * seven times over.
 *
 * ## One screen is real; the rest are still stand-ins
 *
 * `~/devices/:deviceId` is built (#52) — heading block, the Details/Slots switch and
 * the field list, off hand-written records in `./data/devices.ts`. Every other body
 * below says, on the screen, that it has not been built yet: nothing is invented and
 * nothing is borrowed from a neighbouring design. What IS finished everywhere is the
 * way in — the address, the crumb trail in its right shape, and the sidebar row
 * lighting up. The real content lands per screen in #32–#38.
 *
 * The trail comes in three shapes, and one screen of each was built first (#42, #44) to
 * prove them: one plain crumb for a top-level screen, one crumb in two weights for a
 * screen inside the Resource modeling group, and two crumbs plus a back arrow for a
 * screen you drilled into. VPN IDs is the odd one — it has no design at all, anywhere,
 * so its body says so rather than guessing (#35).
 */
export const appRoutes: AppRoute[] = [
    {
        path: "~/dashboard",
        content: <DashboardPage />,
    },
    {
        path: "~/devices",
        content: <DevicesPage />,
    },
    {
        // One device's own screen — the only address here with a piece that changes.
        // There is deliberately no `~/devices/:deviceId/slots` beneath it: Details and
        // Slots are a switch on this one screen, not two destinations, and the switch
        // was kept out of the address (#44, decided 2026-08-18). It lives in a folder
        // INSIDE the list's folder — `./pages/devices/[deviceId]` — because its address
        // lives inside the list's address.
        path: "~/devices/:deviceId",
        content: <DevicePage />,
    },
    {
        path: "~/resource-modeling/device-templates",
        content: <DeviceTemplatesPage />,
    },
    {
        path: "~/resource-modeling/vpn-ids",
        content: <VpnIdsPage />,
    },
    {
        path: "~/executions",
        content: <ExecutionsPage />,
    },
    {
        path: "~/service-inventory",
        content: <ServiceInventoryPage />,
    },
    {
        path: "~/service-orders",
        content: <ServiceOrdersPage />,
    },
];
