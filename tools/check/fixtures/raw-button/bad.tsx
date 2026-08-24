/**
 * Fixture: violates CHECKLIST.md item 6 — a raw `<button>` element. Nothing imports this
 * file; it exists to be caught, and the checker skips `tools/check/fixtures/` on real runs.
 */
export const Bad = <button onClick={() => {}}>Save</button>;
