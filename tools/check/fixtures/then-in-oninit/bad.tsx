/**
 * Fixture: violates CHECKLIST.md item 16 — `.then()` inside `onInit`. The convention is an
 * `async` method with `await`. Exists to be caught.
 */
import { Controller } from "cx/ui";

export class BadController extends Controller {
    onInit() {
        Promise.resolve(1).then((value) => value);
    }
}
