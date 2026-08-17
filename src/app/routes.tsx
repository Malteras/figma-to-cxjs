import { AppRoute } from "./model";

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
 * Every screen here is a marked placeholder until its own ticket fills it in
 * (#32–#38). The point of this slice is that the address resolves, not what it shows.
 *
 * These one-liners are **not** the placeholder screens #45 is for. #45 gives each
 * screen a body that names it properly and a breadcrumb trail to match, and it waits on
 * the frame's sockets (#42). They exist here only because the sidebar (#43) cannot be
 * looked at otherwise: a row whose address falls through to the dashboard can never be
 * seen to light up. #45 replaces every body below.
 */
export const appRoutes: AppRoute[] = [
    {
        path: "~/dashboard",
        content: <div class="p-10">Dashboard — placeholder, see #32.</div>,
    },
    {
        path: "~/devices",
        content: <div class="p-10">Devices — placeholder, see #33.</div>,
    },
    {
        // One device's own screen. #44 builds it properly — the parameterised address,
        // the two-crumb trail and the back arrow. It is stubbed here because it is the
        // only way to SEE the rule this ticket is about: standing on a device, the
        // Devices row above must stay lit.
        path: "~/devices/:deviceId",
        content: <div class="p-10">One device — placeholder, see #44.</div>,
    },
    {
        path: "~/resource-modeling/device-templates",
        content: (
            <div class="p-10">Device Templates — placeholder, see #34.</div>
        ),
    },
    {
        path: "~/resource-modeling/vpn-ids",
        content: <div class="p-10">VPN IDs — no design yet, see #35.</div>,
    },
    {
        path: "~/executions",
        content: <div class="p-10">Executions — placeholder, see #36.</div>,
    },
    {
        path: "~/service-inventory",
        content: (
            <div class="p-10">Service Inventory — placeholder, see #37.</div>
        ),
    },
    {
        path: "~/service-orders",
        content: <div class="p-10">Service Orders — placeholder, see #38.</div>,
    },
];
