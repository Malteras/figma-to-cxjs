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
 */
export const appRoutes: AppRoute[] = [
    {
        path: "~/dashboard",
        content: <div class="p-10">Dashboard — placeholder, see #32.</div>,
    },
];
