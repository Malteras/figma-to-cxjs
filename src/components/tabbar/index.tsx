import { createFunctionalComponent } from "cx/ui";

import { TabbarProps } from "./model";

/**
 * Catalog **Tabbar** container — the Telco DS "Tabbar" (node `15:30`). A flex
 * strip that wraps cx `Tab` widgets; the tabs are an open `children` slot, so a
 * consumer nests their own `Tab`s sharing one `value` binding (clicking a tab
 * writes its `tab` value to that binding, and the matching tab renders active).
 *
 * The shared tab look (idle / hover / active white-pill+shadow / teal
 * keyboard-focus ring) is reconciled onto the cx `Tab` widget in
 * `src/theme/maps/tab.scss`. This component owns the container styling plus the
 * one tab property that differs between the DS mods (corner rounding), in
 * `index.scss`, switched by the DS `mod`:
 *  - **no `mod`** → DS "Default": segmented pill, gray `strong/background-indent`
 *    fill, all corners `radius/sm`, `space/05` inset padding; tabs are fully
 *    rounded pills. The baseline has no name to pass — see `./model.ts`.
 *  - `mod="secondary"` → folder: same fill but only the top corners rounded and no
 *    padding, and the tabs become folder-shaped (top corners rounded, flat bottom)
 *    so the active tab merges into the content region below it.
 *
 * `role="tablist"` marks the strip for assistive tech; the cx `Tab`s inside are
 * the individual controls.
 */
export const Tabbar = createFunctionalComponent(
    ({ mod, className, children }: TabbarProps) => (
        <div class="tabbar" mod={mod} className={className} role="tablist">
            {children}
        </div>
    ),
);
