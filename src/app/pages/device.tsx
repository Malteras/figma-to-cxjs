import { computable, createFunctionalComponent, History, PureContainer } from "cx/ui";

import { Breadcrumbs } from "../../components/breadcrumbs";
import { BreadcrumbItem } from "../../components/breadcrumbs/model";
import { socket } from "../sockets";

/** The device list this screen was drilled into from — the back arrow's and the parent crumb's one target. */
const DEVICE_LIST = "~/devices";

/**
 * **One device** — the detail screen at `~/devices/:deviceId`.
 *
 * The body is a marked placeholder; the real device screen (its heading block, the
 * summary row and the Details/Slots switch) is #52. What is real here is the
 * third and deepest of the trail's shapes, and the first screen in the app you can drill
 * INTO — so it is also the first one with anywhere to go back to (#44).
 *
 * ## The device's name comes out of the address
 *
 * `Route` hands its matched pieces to the screen beneath it under `$route` — so
 * `$route.deviceId` is whatever the address said. It is written as a plain path rather
 * than a typed accessor because it is not part of the app's model at all: it exists only
 * while this route matches, and it is `Route` that puts it there. (That is the sanctioned
 * form for a runtime-only value; see the conventions.)
 *
 * Nothing is looked up. The screen never asks whether a device by that name exists,
 * because there is no device data in the app yet — the list it came from is a placeholder
 * too. So an invented address renders a screen naming a device nobody has. That is
 * correct for now and wrong later: once the list carries real devices, an unknown one has
 * to become a not-found screen rather than a confident heading.
 *
 * ## The trail
 *
 * Two crumbs — "Devices / Device - codaxy-lab-vsim01". The first is the parent list,
 * greyed and clickable; the second is this record, its "Device -" prefix in the lighter
 * weight, the device's own name in the heavier. The design draws exactly this on both
 * device frames (`781:2505` and `1865:2518`).
 *
 * The trail has to be rebuilt whenever the address changes, so `items` is a `computable`
 * over `$route.deviceId` rather than a fixed array — the other two screens can use fixed
 * arrays because each of them only ever renders at one address, and this one renders at
 * as many addresses as there are devices.
 *
 * ## The back arrow
 *
 * Drawn by Breadcrumbs, not by the frame, and it appears only because this screen passes
 * `onBack` — the top-level screens pass nothing and get no arrow. The frame has no idea
 * any of this is happening and gained no prop for it.
 *
 * It pushes `~/devices` rather than calling the browser's own back, so it goes to the
 * parent list from anywhere — including a link opened cold in a fresh tab, where there is
 * no history to step back through and the browser's back would leave the app entirely. In
 * the ordinary flow (list → device) the two land in the same place, which is what the
 * ticket asks for; the difference only shows on a shared link.
 *
 * ## Details and Slots are NOT two addresses
 *
 * The design's "Device" and "Device/Slots" frames are one screen with a two-button
 * switch, not two destinations: everything above the switch — trail, back arrow, heading,
 * summary row, sidebar highlight — is identical in both. The user settled the rest on
 * 2026-08-18: the switch stays out of the address, so there is ONE address per device and
 * arriving always shows Details. Deliberately no `~/devices/:deviceId/slots` route — the
 * absence is the decision, and re-adding one would quietly reverse it.
 */
export const DevicePage = createFunctionalComponent(() => (
    <PureContainer>
        <Breadcrumbs
            putInto={socket.breadcrumb}
            items={computable(
                "$route.deviceId",
                (deviceId: string): BreadcrumbItem[] => [
                    { text: "Devices", href: DEVICE_LIST },
                    { title: "Device", text: deviceId },
                ],
            )}
            onBack={() => History.pushState({}, null, DEVICE_LIST)}
        />

        <div
            putInto={socket.body}
            class="p-10"
            text={{ tpl: "One device ({$route.deviceId}) — placeholder, see #44." }}
        />
    </PureContainer>
));
