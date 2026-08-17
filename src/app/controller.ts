import { Controller } from "cx/ui";

import { $m } from "./model";

/**
 * Seeds the product app's own starting state.
 *
 * These defaults belong to the app surface, so they are set when the app mounts —
 * not at module load next to the store. Two reasons that matters:
 *
 * - **A surface owns its own state.** The catalog and the app share one store but
 *   nothing else; a file that seeds both has to be edited every time either grows a
 *   setting, and it silently seeds the catalog's keys even when the catalog is never
 *   opened.
 * - **Module-level seeding runs before anything is mounted**, so it cannot depend on
 *   anything and cannot be undone. `onInit` runs in the widget lifecycle, where the
 *   store is a real store and the values can later be derived from the address or a
 *   saved preference without moving the code again.
 *
 * `init` (not `set`): it writes only when the key is still empty, so a hot reload does
 * not throw the sidebar back open while you are working.
 *
 * Only ONE key is seeded, and that is the whole point. The sidebar's collapsed flag and
 * the floating panel's open flag both start off, which is what an unset key already
 * means — seeding them `false` would be a line of code that changes nothing. Resource
 * modeling is the exception because it starts OPEN, which is the one thing unset cannot
 * say.
 */
export class AppController extends Controller {
    onInit() {
        // Resource modeling starts open — the DS draws it expanded on every screen.
        this.store.init($m.$app.navGroups.resourceModeling, true);
    }
}
