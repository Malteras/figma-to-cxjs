import { Controller } from "cx/ui";

import { $page } from "./model";

/**
 * Seeds the component catalog's own starting state — the entry it opens on, and the
 * colour mode.
 *
 * Set when the catalog mounts rather than at module load beside the store, so the
 * catalog owns its state and the product app never seeds keys it does not use. See
 * `app/controller.ts` for the same reasoning on the other surface.
 *
 * Two keys, not four. The sidebar's collapsed flag starts off and the open-groups map
 * starts empty — both of which an unset key already says, so seeding `false` and `{}`
 * would be dead lines. The map in particular needs no seeding to "exist": a write to
 * `$page.expandedGroups.SomeGroup` builds the map on its way down.
 *
 * The colour mode is safe to seed here even though it dresses the whole page: the
 * `<html data-theme>` attribute is written by the toggle's own click handler in
 * `index.tsx`, never by this value, and nothing outside the catalog reads it. With the
 * catalog unopened the page simply stays on its default light tokens.
 */
export class ShowcaseController extends Controller {
    onInit() {
        this.store.init($page.active, "button");
        this.store.init($page.theme, "light");
    }
}
