/**
 * Fixture: violates CHECKLIST.md line 5 — the `-expr` / `-bind` / `-tpl` suffix props.
 *
 * This build has no CxJS transform plugin, so these props typecheck and then silently
 * no-op at runtime, which is exactly why the rule exists. Nothing imports this file; it
 * is here to be caught. The checker skips `tools/check/fixtures/` when collecting changed
 * files, so a deliberately-broken fixture never fails a real run.
 *
 * The awkward spellings below are deliberate. A rule that only catches the tidy form is a
 * rule that misses the real thing, and there is no formatter in this repo to normalise
 * spacing, so every one of these shapes can reach a review.
 */
export const Bad = (
    <div class="row">
        <span text-bind="$page.name" />
        <span text-tpl="{$page.count} devices" />
        <div class-expr="{$page.active} ? 'on' : 'off'" />

        {/* Whitespace around `=` is legal JSX. */}
        <span text-bind = "$page.name" />

        {/* So is putting the `=` on the next line, which defeats a line-by-line scan. */}
        <span
            text-bind
            = "$page.name"
        />

        {/* An attribute name that contains a dash of its own must still be named in full. */}
        <input aria-label-bind="$page.name" />
    </div>
);
