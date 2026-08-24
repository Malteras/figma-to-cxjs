/**
 * Fixture: violates CHECKLIST.md item 15 — `private` on a Controller method. CxJS invokes
 * controller methods dynamically, so the modifier only lies. Exists to be caught.
 */
import { Controller } from "cx/ui";

export class BadController extends Controller {
    onInit() {
        this.load();
    }

    private load() {}
}
