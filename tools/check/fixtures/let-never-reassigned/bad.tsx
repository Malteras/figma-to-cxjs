/**
 * Fixture: violates CHECKLIST.md item 17 — a `let` that is never reassigned. The stock
 * `prefer-const` rule catches it. Exists to be caught.
 */
export function badCount(items: string[]) {
    let total = items.length;
    return total;
}
