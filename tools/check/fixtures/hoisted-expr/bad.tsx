/**
 * Fixture: violates CHECKLIST.md item 12 twice — an `expr(...)` and an accessor chain each
 * hoisted into a local variable, which breaks CxJS reactivity. Exists to be caught.
 */
import { expr } from "cx/ui";

declare const $m: { active: boolean; name: string };

const hoisted = expr($m.active, (active: boolean) => (active ? "on" : "off"));
const chain = $m.name;

export const Bad = <div class={hoisted} text={chain} />;
