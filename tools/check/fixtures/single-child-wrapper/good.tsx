import { createModel } from "cx/data";
import { Repeater } from "cx/widgets";

const { $list } = createModel<{ $list: { items: { id: string }[] } }>();

/**
 * Fixture: the shapes the rule must leave alone. The empty `flex-1 ml-auto` div is a
 * spacer between siblings — it wraps nothing and is deliberate. The div around the
 * `Repeater` is load-bearing: a `Repeater` renders no DOM element, so the class has
 * nowhere else to land and the div is the layout context for the rows.
 */
export const Good = (
    <div class="toolbar flex gap-2">
        <span class="toolbar_title" text="Devices" />
        <div class="flex-1 ml-auto" />
        <span text="right side" />
        <div class="list">
            <Repeater records={$list.items}>
                <span text={{ bind: "$record.id" }} />
            </Repeater>
        </div>
    </div>
);
