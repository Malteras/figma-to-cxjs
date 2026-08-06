import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { SearchButtonProps } from "./model";

/**
 * Catalog **Search Button** — the DS "Spotlight" (master `2452:12650`), as placed in the
 * App Layout header (instance `2452:12711`).
 *
 * ```
 * <SearchButton onClick={openCommandPalette} />
 * <SearchButton hint="Ctrl+K" onClick={openCommandPalette} />
 * ```
 *
 * A plain cx `Button` — no mod. The Figma name says "Spotlight" and it reads like a
 * search box, but the master holds exactly one child, an instance of the DS `Button`, and
 * its bound tokens match `Button / Mod=Neutral, State=Idle` exactly. The base button map
 * in `theme/maps/button.scss` is already reconciled to that variant, so the DS fill,
 * radius, border, elevation and text all arrive from the theme — and so do hover, press
 * and focus, which the node itself never draws (P6 satisfied by the widget; no designer
 * flag needed).
 *
 * The magnifier is the DS Feather outline, registered over cx's filled default in
 * `icons/search.tsx`.
 *
 * See `model.ts` for the node's token bindings, the name swap agreed with the user, and
 * the accessible-name construction.
 */
export const SearchButton = createFunctionalComponent(
    ({
        hint = "⌘K",
        label = "Search",
        onClick,
        className,
    }: SearchButtonProps) => (
        <Button
            class="searchbutton"
            className={className}
            icon="search"
            text={hint}
            aria-label={label}
            onClick={onClick}
        />
    ),
);
