/** Fixture: the same check written the way the convention requires — `truthy()`. */
import { truthy } from "cx/ui";

declare const $m: { active: boolean };

export const Good = <div visible={truthy($m.active)} />;
