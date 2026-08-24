/** Fixture: the same controller with the modifier dropped, as the convention requires. */
import { Controller } from "cx/ui";

/** The controller with the modifier dropped, so CxJS can invoke the method. */
export class GoodController extends Controller {
    onInit() {
        this.load();
    }

    load() {}
}
