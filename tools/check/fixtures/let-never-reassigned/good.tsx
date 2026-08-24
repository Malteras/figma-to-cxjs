/** Fixture: `let` where it is reassigned, `const` where it is not — as the convention requires. */
export function goodCount(items: string[]) {
    let total = 0;
    for (const item of items) total += item.length;
    return total;
}
