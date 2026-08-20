import { createModel } from "cx/data";

/**
 * Store model for the **device list screen** (`~/devices`) — this folder's `index.tsx`.
 *
 * A branch of its own rather than a key under `$page` or `$app`. `$page` belongs to the
 * component catalog (`src/showcase/model.ts`), the two surfaces share one store, and two
 * models writing one branch is how keys start colliding. `$app` is the frame's state —
 * the sidebar, the bell, the search panel — and this is one screen's.
 *
 * The child screen (`./[deviceId]/model.ts`) keeps a separate branch. They are two
 * screens that happen to sit at nested addresses, not one screen with two halves:
 * nothing the list holds is read by the one-device screen, and a shared branch would
 * make it look as though something were.
 */
export interface DevicesPageModel {
    $devices: DevicesPageState;
}

/**
 * What the list screen owns.
 *
 * **Nothing yet** — the body is still the stand-in block (#33 builds the real list). The
 * branch is declared now so the sort order, the paging position and the filter row have
 * a named home the moment the list is real, and so the address family reads the same as
 * every other screen folder.
 */
export interface DevicesPageState {}

export const { $devices } = createModel<DevicesPageModel>();
