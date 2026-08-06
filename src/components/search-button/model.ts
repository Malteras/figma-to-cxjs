// StringProp comes from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are structurally
// incompatible to TypeScript.
import { StringProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Search Button** — the DS "Spotlight" component (master
 * `2452:12650`), as placed in the App Layout header (instance `2452:12711`).
 *
 * ## Why the name in code is not the name in Figma
 *
 * Figma calls it "Spotlight" and it reads like a search box, but the node is not a field:
 * the master contains exactly ONE child, an instance of the DS `Button`, and its bound
 * variables are identical token-for-token to `Button / Mod=Neutral, State=Idle`
 * (`29:145`). There is no caret, no placeholder and no value — it is a button whose
 * contents happen to be a magnifier and a keyboard hint. So the code artifacts are named
 * after the widget actually used (`search-button` / `SearchButton`), while the catalog
 * nav label and page heading keep the Figma name "Spotlight". Confirmed with the user
 * before implementation (issue #21).
 *
 * ## What the node shows, and what it leaves to the widget
 *
 * | element | value | source |
 * |---|---|---|
 * | box | `cx-button/padding-x` + `-y` (8), `border-radius` (8), `border-width` (1) | bound DS component tokens |
 * | fill | `cx-button/background-color` | bound — the plain Neutral button fill |
 * | shadow | `cx/button/box-shadow` = `elevation/30` drop + `elevation/highlight` inner | bound composite → `--shadow-30` |
 * | glyph | DS "Search" 16px Feather stroke, `global/text` | Icons page `41:68` — cx's own `search` is a filled magnifier, so it is overridden in `icons/search.tsx` |
 * | hint | `⌘K`, 13/16 weight 500, `global/text` | `cx-button/font-*` |
 * | gap | `space/10` (4) between glyph and hint | bound |
 *
 * Every one of those is what the repo's base (no-mod) button map already renders — the
 * map was reconciled to DS Neutral in `theme/maps/button.scss` — so this component adds
 * no styling of its own. It is a cx `Button` with an icon, a text and a handler.
 *
 * **Interactive states (P6).** The Spotlight master is variant-less: it draws only the
 * resting look. But the DS Button set ships `Mod=Neutral` in Idle, Hover (`324:101`),
 * Active (`470:5217`), Focus (`5582:9671`) and Disabled (`98:136`), and the base button
 * map already carries all of them — so hover, press and the focus ring arrive already
 * correct. P6 is satisfied by the themed widget and there is **no designer flag** here,
 * the same position the header bell and the sidebar toggle are already in.
 *
 * ## Scope
 *
 * The node is the closed, resting affordance only. What opens when it is pressed — a
 * command palette / search overlay — is not part of this component and is not in the DS;
 * the caller decides, through {@link SearchButtonProps.onClick}.
 *
 * ## Accessibility
 *
 * The visible text is the shortcut hint, which would make a useless accessible name, so
 * the name is carried by an `aria-label` ("Search") and the hint is announced after it.
 * The `⌘` character is Mac-specific, which is why the hint is a prop rather than being
 * hardcoded — an app that knows its platform can pass `Ctrl+K`.
 */
export interface SearchButtonProps {
    /**
     * the keyboard-shortcut hint printed beside the magnifier. Defaults to `"⌘K"`, the
     * literal string in the DS node. Bindable, so an app that detects its platform can
     * swap in `Ctrl+K`.
     */
    hint?: StringProp;
    /**
     * the button's accessible name. Defaults to `"Search"`.
     *
     * A plain string, not a binding: it lands on `aria-label`, which cx forwards as a raw
     * DOM attribute rather than resolving as a prop, so a binding here would be written
     * out verbatim.
     */
    label?: string;
    /** click handler — opens the caller's search surface */
    onClick?: (e: any, instance: any) => void;
    /** extra class on the button */
    className?: ClassProp;
}
