/** Fixture: the same work written the way the convention requires — `async` + `await`. */
import { Controller } from "cx/ui";

/** The controller whose `onInit` awaits instead of chaining `.then()`. */
export class GoodController extends Controller {
    async onInit() {
        await Promise.resolve(1);
    }
}
