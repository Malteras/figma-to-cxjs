import { Controller } from "cx/ui";

/**
 * The device list screen's controller.
 *
 * **It does nothing yet, on purpose.** The screen's body is still the stand-in block
 * (#33 builds the real list), so there is no state to seed and nothing to derive. It is
 * wired into the screen anyway (`./index.tsx`) rather than left for later, so that the
 * work which fills the list — reading the records, sorting them, remembering the sort —
 * has a place to land that is already mounted and already reachable from the markup.
 *
 * When it does gain a body, the split follows what the sibling screen already does
 * (`./[deviceId]/controller.ts`): anything DERIVED from something else is an
 * `addComputable`, and anything that is a fact about ARRIVING — a sort order reset, a
 * page number reset — is an `addTrigger`.
 */
export class DevicesPageController extends Controller {
    onInit() {
        // Nothing to seed or derive while the body is a stand-in — see the note above.
    }
}
