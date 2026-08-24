/** Fixture: the same data reached the way the convention requires — a typed accessor chain. */
declare const $m: { name: string };

/** The text reached through a typed accessor chain. */
export const Good = <span text={$m.name} />;
