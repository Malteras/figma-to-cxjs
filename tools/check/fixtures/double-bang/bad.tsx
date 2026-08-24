/**
 * Fixture: violates CHECKLIST.md item 11 — `!!` applied to an accessor chain. The chain is
 * a proxy object, so `!!` is always true regardless of the store value. Exists to be caught.
 */
declare const $m: { active: boolean };

export const Bad = <div visible={!!$m.active} />;
