
/**
 * One value's answer to "did somebody fill this in": the value to keep, or `null` for a
 * blank. Text comes back trimmed.
 *
 * Split out because a field and one entry of a multi-picker have to answer it the same way —
 * that consistency is the whole point, and it is what a length check on the array quietly got
 * wrong.
 *
 * `null` is the only "blank" marker, which is why a genuine `null` in the draft counts as one:
 * a picker opened and closed is not an answer.
 */
function filledInValue(value: unknown): unknown {
    if (value == null) return null;
    if (typeof value != "string") return value;
    const trimmed = value.trim();
    return trimmed == "" ? null : trimmed;
}
/**
 * **The fields somebody actually filled in** — what Apply hands over.
 *
 * The panel keeps a draft while it is open: every field a page drops into it writes
 * straight into one object, and nothing reaches the table until Apply is pressed. That
 * draft is not the filter, though. A box someone typed in and then emptied again leaves an
 * empty string behind, and a picker they opened and closed leaves a `null` — hand those
 * over as they are and the table starts hunting for rows whose name is nothing at all.
 *
 * So this is the step between the two: it copies the draft, minus every field nobody
 * answered. Left out are empty and whitespace-only text, `null`, `undefined`, and a
 * multi-picker with nothing chosen. Kept are `0` and `false`, which are answers a person
 * gave and not blanks — the trap, because code that tests a value the lazy way throws both
 * away.
 *
 * **Text comes out trimmed.** A filter reading `"  core-01  "` is a filter on `core-01` —
 * the spaces are invisible on screen, so handing them to the table means handing over
 * something the user cannot see and cannot explain when nothing matches.
 *
 * The draft itself is never touched — a fresh object comes back, so the panel's fields keep
 * whatever is in them after Apply. **The copy is one level deep**, which is worth saying out
 * loud: text and lists are rebuilt, but a field holding a whole object hands over that same
 * object, so writing into it afterwards writes into the draft too. Nothing filters on an
 * object-valued field today, and going deeper would do more harm than good — it would rebuild
 * a date or anything else with behaviour attached into a plain bag of properties. If a screen
 * ever does filter on a nested object, it copies it on the way in rather than expecting this
 * to.
 *
 * ```tsx
 * // the page decides what "filtering" means; this decides what it is given
 * onApply={(_e, { store }) => store.set($page.filter, filledIn(store.get($page.draft)))}
 * ```
 */
export function filledIn<T extends object>(
    draft: T | null | undefined,
): Partial<T> {
    const out: Partial<T> = {};
    if (!draft) return out;

    for (const [key, value] of Object.entries(draft)) {
        if (value == null) continue;

        if (Array.isArray(value)) {
            // A multi-picker follows the same rule as a single box, entry by entry: the
            // blanks come out, and if that empties the list the whole field is dropped. Left
            // alone, an array holding one empty string would sail through the length check
            // and become a search for the empty string — the exact thing this is here to
            // stop. A fresh array comes back, so the panel's own selection is untouched.
            const kept = value.filter((entry) => filledInValue(entry) != null);
            if (kept.length == 0) continue;
            out[key as keyof T] = kept.map(filledInValue) as T[keyof T];
            continue;
        }

        const kept = filledInValue(value);
        if (kept == null) continue;
        out[key as keyof T] = kept as T[keyof T];
    }

    return out;
}

/**
 * **Which action bar the filter panel hangs off**, starting from the invisible marker cx
 * leaves where the panel is written.
 *
 * cx hands that marker over and expects the anchor back. Climbing straight up from it — what
 * `closest()` does, and what every other dropdown in this app does — cannot work here: the
 * panel is written NEXT TO the strip, not inside it, so the strip is never one of the
 * marker's ancestors.
 *
 * So it walks outwards instead, and at every level it looks **backwards first**: the things
 * written before the panel, nearest first, then the level itself, then out one more. That
 * order is not an implementation detail, it is the rule — the panel belongs to the strip most
 * recently written above it, which is exactly what someone reading the markup top to bottom
 * would say. A screen with two tables therefore gets it right even when both panels sit at
 * the bottom of the screen rather than tucked inside their own blocks, and a strip written
 * AFTER the panel is never picked up by mistake.
 *
 * A first pass climbed the ancestors and searched each one downwards. It got the ordinary
 * arrangement right and quietly got two tables wrong: the first ancestor holding both strips
 * is the whole screen, and searching it downwards returns whichever strip comes first in the
 * markup — so the second table's panel hung off the first table's bar, with no error and
 * nothing on screen to say so.
 *
 * Nothing found means nothing to hang off, so the marker itself comes back rather than
 * throwing: the panel lands where it was written, which is visibly wrong in the right place
 * instead of taking the screen down.
 */
export function anchorOf(beaconEl: Element, selector: string): Element {
    for (let el: Element | null = beaconEl; el; el = el.parentElement) {
        for (
            let before = el.previousElementSibling;
            before;
            before = before.previousElementSibling
        ) {
            if (before.matches(selector)) return before;
            const inside = before.querySelector(selector);
            if (inside) return inside;
        }

        if (el.matches(selector)) return el;
    }

    return beaconEl;
}
