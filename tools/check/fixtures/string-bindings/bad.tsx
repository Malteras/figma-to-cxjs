/**
 * Fixture: violates CHECKLIST.md item 10 four ways — reaching for the store through
 * `window.store` (dot and bracket spelling alike), and a raw string binding `bind("…")`
 * (plain string and template literal alike). Exists to be caught.
 */
declare function bind(path: string): unknown;

const fromStore = window.store;
const fromBracket = window["store"];

export const Bad = (
    <span text={bind("$page.name")} title={fromStore} class={bind(`$page.mod`)} id={fromBracket} />
);
