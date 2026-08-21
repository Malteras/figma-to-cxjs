import { createModel } from "cx/data";
import { expr, tpl } from "cx/ui";
import { Repeater } from "cx/widgets";

const { $example } = createModel<{
    $example: { name: string; count: number; active: boolean; devices: { id: string }[] };
}>();

/**
 * Fixture: the same markup as `bad.tsx`, written the way the convention actually requires —
 * **typed accessor chains**, with `tpl()` for templating and `expr()` for the rest. Strings
 * are what this project moved away from: the typed forms are the only ones that give type
 * safety, IDE navigation and a safe rename, so a string binding is not the "good" version of
 * a suffix prop, it is just a quieter version of the same problem.
 *
 * The `Repeater` line carries the one legitimate string here. `$index` exists only as a
 * runtime string-expression variable and has no typed accessor chain, so the object form is
 * the documented escape hatch for it (see `.claude/cxjs/bindings.md`). It is in this fixture
 * deliberately: the rule has to stay quiet on the sanctioned escape hatch as well, otherwise
 * the only way to satisfy it inside a `Repeater` would be the suffix prop it exists to catch.
 *
 * This is the negative case, and it is the point of the pair: a rule that silently matches
 * nothing is invisible, so every rule must be shown staying quiet on good code.
 */
export const Good = (
    <div class="row">
        <span text={$example.name} />
        <span text={tpl($example.count, "{0} devices")} />
        <div class={expr($example.active, (active) => (active ? "on" : "off"))} />
        <Repeater records={$example.devices}>
            <span visible={{ expr: "{$index} < 3" }} text={{ bind: "$index" }} />
        </Repeater>
    </div>
);
