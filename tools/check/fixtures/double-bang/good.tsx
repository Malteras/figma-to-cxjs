/** Fixture: the same check written the way the convention requires — `truthy()`. */
import { truthy } from "cx/ui";

declare const $m: { active: boolean };

/** The visibility check written with `truthy()`, as the convention requires. */
export const Good = <div visible={truthy($m.active)} />;
