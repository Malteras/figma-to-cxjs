/**
 * **The labels on the three blank spots in the app frame.**
 *
 * The frame leaves a blank spot by giving it a label — `ContentPlaceholder name={…}` in
 * `./index.tsx`. A screen says which spot a piece of it belongs in by writing the same
 * label — `putInto={…}`. CxJS then carries that piece up into the matching spot.
 *
 * Both sides have to write the label identically, and **CxJS cannot check that they do**:
 * the prop is a plain string. Spell it wrong at either end, or forget it entirely, and
 * there is no error and no warning — the piece just never appears. That is the whole
 * reason this file exists: the label is written once here, and both sides import it
 * instead of typing it out.
 *
 * Listed top to bottom, in the order the frame draws them (`./index.tsx`).
 *
 * The reasoning behind the arrangement — why the frame is not handed page content as
 * props — is in `docs/specs/app-shell.md`, which calls these spots **sockets**. Same
 * thing, design-side word.
 */
export const contentName = {
    /** The crumb trail, at the left end of the top strip. */
    breadcrumb: "breadcrumb",
    /**
     * The page's heading block — the big title, its fold arrow, the line under it and
     * the row of label-and-value pairs, plus anything a screen wants attached below them
     * (the device screen puts its Details/Slots switch there).
     *
     * It sits in the white top card, under the crumb trail and separated from it by a
     * hairline. It is a separate spot rather than just the top of the body because the
     * body starts below the card's edge — dropped in there the heading would land on the
     * wrong background, and every screen with a heading afterwards would copy that.
     */
    heading: "heading",
    /**
     * The screen itself — everything below the top card.
     *
     * The string is `"page"` and not `"body"` because `"body"` is what CxJS falls back to
     * when a `ContentPlaceholder` is given no label at all
     * (`ContentPlaceholder.prototype.name`), so using it risks catching content meant for
     * something else.
     */
    body: "page",
} as const;
