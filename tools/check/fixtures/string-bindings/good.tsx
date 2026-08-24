/** Fixture: the same data reached the way the convention requires — a typed accessor chain. */
declare const $m: { name: string };

export const Good = <span text={$m.name} />;
