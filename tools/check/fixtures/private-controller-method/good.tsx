/** Fixture: the same controller with the modifier dropped, as the convention requires. */
import { Controller } from "cx/ui";

export class GoodController extends Controller {
    onInit() {
        this.load();
    }

    load() {}
}
