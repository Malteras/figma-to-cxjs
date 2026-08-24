/** Fixture: the same bindings written the way the convention requires — inline on the prop. */
import { expr } from "cx/ui";

declare const $m: { active: boolean; name: string };

export const Good = (
    <div
        class={expr($m.active, (active: boolean) => (active ? "on" : "off"))}
        text={$m.name}
    />
);
