/// <reference types="vite/client" />

import { Store } from "cx/data";
import {
    FirstVisibleChildLayout,
    History,
    PureContainer,
    startHotAppLoop,
    Url,
} from "cx/ui";
import { Debug } from "cx/util";
import { enableTooltips, Route } from "cx/widgets";
import { renderThemeVariables, defaultPreset } from "cx-theme-variables";

import "./icons";
import { App } from "./app";
import { $m, AppModel } from "./app/model";
import { Showcase } from "./showcase";
import { $page, ShowcaseModel } from "./showcase/model";

import "./tailwind.css";
import "./index.scss";

/**
 * Bridge the Telco DS tokens onto CxJS v26 widget theming (issues #5 + #15).
 *
 * Two layers feed the widget theme:
 *
 * 1. **Global / semantic bridge (#5)** — the keys set explicitly below point each
 *    `cx-theme-variables` semantic key at a DS `@theme` token (a CSS custom
 *    property from tailwind.css), mirroring the DS's own `CxTheme` collection
 *    (primary→accent, borderRadius→radius/sm, fontSize→text-md, danger→danger),
 *    plus extensions where the DS left a key unmapped, plus the elevation map.
 *
 * 2. **Per-widget component layer (#15)** — the DS `Components` collection (115
 *    vars / 18 cx-* widgets) is emitted as a static `--cx-*` token layer in
 *    tailwind.css, using the exact custom-property names the widget CSS reads.
 *    Because `renderThemeVariables(defaultPreset)` would re-emit those same
 *    `--cx-*` vars at runtime and win the cascade, every DS-covered per-widget
 *    key is stripped from the preset below (`dsCoveredWidgetKeys`) — leaving the
 *    static DS layer authoritative. Keys the DS does NOT cover (grid/chart/
 *    progressBar/button hover-active state-mix/radio size/…) stay on defaultPreset.
 *    (Slider joined this layer on 2026-08-03, when the DS added a `cx-sliders/*`
 *    collection; it used to be bridged on the preset with the positive/* green.)
 *
 * Everything resolves at runtime from CSS custom properties, so the DS stays the
 * single source of truth and widgets follow light/dark mode automatically.
 */
const themePreset = {
    ...defaultPreset,
    // Core — mirrors the DS CxTheme collection
    primaryColor: "var(--color-accent-background)",
    primaryTextColor: "var(--color-global-text)",
    dangerColor: "var(--color-danger-background)",
    dangerTextColor: "var(--color-global-text-inverse)",
    borderRadius: "var(--radius-sm)",
    fontSize: "var(--text-md)",
    fontFamily: "var(--font-base)",
    // Field padding — the DS Input/Select/DateField box uses 8px on every side
    // (Field padding space/05 2px + Value padding space/15 6px = 8px, node 203:315).
    // These native cx vars drive not just the box padding but the FIELD TOOL geometry:
    // the left icon's `left` = padding-y + border, and the value text's left padding
    // reserves padding-y + icon-size + padding-y. defaultPreset ships 6px, which left
    // the DateField calendar icon at 7px (6+1) instead of the DS's 9px — ~2px too far
    // left, hugging the border. (DateField is the first field with a LEFT icon, so
    // it's the first place the gap shows; text-only fields never exposed it.) Pin to
    // 8px so tools land on the DS positions. These vars ALSO feed cx's box padding
    // (`$cx-default-input-padding`), so the input map no longer sets `padding` itself;
    // field height is unchanged (8px either way — was the retired shorthand, now these).
    inputPaddingX: "8px",
    inputPaddingY: "8px",
    // Extensions — semantic keys the DS CxTheme collection leaves unmapped
    accentColor: "var(--color-accent-background)",
    // Text ON the accent fill (e.g. a selected LookupField/Menu option). Must contrast
    // the accent, which is mode-adaptive (accent-background = #51515c light / #e4e5e7
    // dark), so pin the mode-adaptive inverse (global/text-inverse = #fafafa light /
    // #050505 dark) — mirrors primaryTextColor/dangerTextColor. Without this the key
    // fell back to a default that resolved to the accent colour itself → invisible
    // selected-option text (surfaced by the Select migration; fixes all accent lists).
    accentTextColor: "var(--color-global-text-inverse)",
    warningColor: "var(--color-warrning-background)",
    successColor: "var(--color-positive-background)",
    textColor: "var(--color-global-text)",
    backgroundColor: "var(--color-canvas-background)",
    surfaceColor: "var(--color-surface-background)",
    borderColor: "var(--color-global-border)",
    // Slider — NOT here any more. The DS added a `cx-sliders/*` component-token
    // collection (re-read 2026-08-03), so slider joins the #15 static layer in
    // tailwind.css like Switch/Checkbox/Radio; its keys are stripped below. The
    // earlier positive/* green mapping is superseded — the DS slider is grey now.
    // Elevation — mirrors the DS cx/* box-shadow effect styles onto the matching
    // elevation step. The remaining shadow keys cascade via defaultPreset's own
    // var() refs (tooltip→overlay, switch→box-shadow, slider→button).
    boxShadow: "var(--shadow-30)", // DS cx/section + general resting
    buttonBoxShadow: "var(--shadow-30)", // DS cx/button/box-shadow
    buttonHoverBoxShadow: "var(--shadow-40)", // DS cx/button/hover-box-shadow
    overlayBoxShadow: "var(--shadow-50)", // DS cx/overlay/box-shadow
    sectionBoxShadow: "var(--shadow-30)", // DS cx/section/box-shadow
    // DS cx/toast/box-shadow is elevation/50 DROP-only (NO inner highlight, unlike
    // the general overlay) + a 14px backdrop blur. So toast breaks out of the
    // overlay cascade with the drop-only shadow here (ladder step 1 — a real
    // `toastBoxShadow` key → `--cx-toast-box-shadow`); the blur, which box-shadow
    // can't express, is a `backdrop-filter` in theme/overrides/toast.scss.
    toastBoxShadow: "var(--shadow-50-drop)", // DS cx/toast/box-shadow (drop only)
};

/**
 * DS-covered per-widget keys — their values live in the static `--cx-*` token
 * layer in tailwind.css. Stripping them from the preset means renderThemeVariables
 * does not re-emit (and override) them at runtime, so the DS layer wins. Mirrors
 * the DS `Components` collection 1:1 onto `cx-theme-variables`' variableMap names.
 */
const dsCoveredWidgetKeys = [
    "buttonBackgroundColor",
    "buttonColor",
    "buttonBorderColor",
    "buttonFontSize",
    "buttonLineHeight",
    "buttonPaddingX",
    "buttonPaddingY",
    "buttonBorderWidth",
    "buttonFontWeight",
    "buttonBorderRadius",
    "listItemPaddingX",
    "listItemPaddingY",
    "menuItemPaddingX",
    "menuItemPaddingY",
    "tooltipBackgroundColor",
    "tooltipBorderColor",
    "tooltipFontSize",
    "tooltipPadding",
    "tooltipBorderWidth",
    "tooltipBorderRadius",
    "tooltipArrowSize",
    "tooltipColor",
    "tooltipErrorBackgroundColor",
    "tooltipErrorBorderColor",
    "tooltipErrorColor",
    "toastBackgroundColor",
    "toastBorderColor",
    "toastBorderWidth",
    "toastBorderRadius",
    "toastPadding",
    "windowBorderColor",
    "windowBorderWidth",
    "windowBackgroundColor",
    "windowColor",
    "windowFontSize",
    "windowHeaderColor",
    "windowHeaderBackgroundColor",
    "windowHeaderPadding",
    "windowHeaderMargin",
    "windowHeaderFontSize",
    "windowHeaderFontWeight",
    "windowHeaderBorderWidth",
    "labelPaddingY",
    "labelPaddingX",
    "labelFontSize",
    "labelFontFamily",
    "labelFontWeight",
    "labelLineHeight",
    "labelColor",
    "placeholderColor",
    "inputWidth",
    "inputColor",
    "inputBackgroundColor",
    "inputBorderColor",
    "inputFontSize",
    "inputLineHeight",
    "inputBorderWidth",
    "inputTagBackgroundColor",
    "inputTagFontSize",
    "inputTagSpacing",
    "inputTagBorderRadius",
    "inputTagBorderWidth",
    "inputTagPadding",
    "checkboxSize",
    "checkboxCheckedBackgroundColor",
    "checkboxCheckedBorderColor",
    "checkboxCheckedColor",
    "radioCheckedBorderColor",
    "radioCheckedColor",
    "switchAxisSize",
    "switchAxisBackgroundColor",
    "switchRangeBackgroundColor",
    "switchHandleSize",
    "switchWidth",
    "switchHandleBackgroundColor",
    "switchHandleBorderColor",
    "sliderAxisSize",
    "sliderAxisColor",
    "sliderRangeColor",
    "sliderHandleColor",
    "sliderHandleBorderColor",
    "sliderHandleBorderWidth",
    "sliderHandleSize",
    "sliderHandleBoxShadow",
    "sliderHandleHoverBoxShadow",
    "calendarBorderWidth",
    "calendarPadding",
    "calendarHeaderFontWeight",
    "calendarBackgroundColor",
    "calendarHeaderBackgroundColor",
    "calendarDayPaddingX",
    "calendarDayPaddingY",
    "calendarDayLineHeight",
    "calendarDayFontSize",
    "dateTimePickerBorderWidth",
    "dateTimePickerBackgroundColor",
    "dateTimePickerPadding",
    "wheelBorderWidth",
    "wheelBorderColor",
    "wheelOptionPaddingX",
    "wheelOptionPaddingY",
    "monthPickerBorderWidth",
    "monthPickerBackgroundColor",
    "monthPickerPadding",
    "monthPickerYearFontWeight",
    "monthPickerQuarterColor",
    "monthPickerCellLineHeight",
    "monthPickerFontSize",
    "monthPickerWidth",
    "monthPickerCellFontSize",
    "monthPickerCellPadding",
    "monthPickerYearFontSize",
    "monthPickerYearColor",
    "sectionBorderWidth",
    "sectionBackgroundColor",
    "sectionHeaderPadding",
    "sectionHeaderMargin",
    "sectionColor",
    "sectionBorderRadius",
    "sectionHeaderFontWeight",
    "sectionBorderColor",
    "dropdownPadding",
    "dropdownBorderWidth",
] as const;

for (const key of dsCoveredWidgetKeys) delete themePreset[key];

renderThemeVariables(themePreset);

// cx's tooltip machinery is opt-in — the `tooltip` prop on any widget is inert
// until `enableTooltips()` wires the mouse-move/leave ops (cx ships it behind
// `enableAllInternalDependencies`, which this app doesn't otherwise need). Required
// for the Tooltip showcase; harmless for every other widget.
enableTooltips();

Debug.enable("app-data");

// Two surfaces, one store: the product app (`$app`, plus the root-level `url`) and
// the component catalog (`$page`). Separate models, deliberately — the catalog does
// not route and the app does not read the catalog's selection.
const store = new Store<AppModel & ShowcaseModel>();

// Seed the catalog selection + color mode. The theme toggle (in the showcase
// shell) flips `$page.theme` and mirrors it onto `<html data-theme>`, the hook
// `tailwind.css` keys off for the DS light/dark token swap.
store.init($page.active, "button");
store.init($page.expandedGroups, {});
store.init($page.navCollapsed, false);
store.init($page.theme, "light");

store.init($m.$app.navCollapsed, false);
store.init($m.$app.navPanelOpen, false);

/**
 * Real addresses, not a hash (#31). `Url` resolves every `~/`-prefixed link against
 * this base, and `History` binds the browser's address into the store — so `Route`
 * matching, `Link` clicks, the back button and a refresh are all the same one
 * mechanism, built on `pushState`.
 *
 * The base comes from Vite so a future deploy under a subpath needs no code change.
 * It is `/` in development, which is also why Vite's dev server already serves the
 * app for unrecognised paths. **Any other host needs the same one line of
 * configuration — serve `index.html` for unknown paths — or a deep link will 404 on
 * refresh.** Flagged in #31 as an open question; nothing here can fix it.
 */
Url.setBase(import.meta.env.BASE_URL);
History.connect(store, "url");

/**
 * The one place the two surfaces are told apart. Everything under `~/catalog` is the
 * component catalog, unchanged and un-routed — it keeps selecting entries through the
 * store, and its `#/…` links keep behaving exactly as they did. Every other address
 * belongs to the product app, which owns its own address table (`app/routes.tsx`).
 *
 * `FirstVisibleChildLayout` renders only the first child that matches, so the app is
 * reached precisely when the catalog route does not match — no second condition to
 * keep in step with the first.
 */
const Surface = (
    <PureContainer layout={FirstVisibleChildLayout}>
        <Route path="~/catalog" prefix url={$m.url}>
            <Showcase />
        </Route>

        <App />
    </PureContainer>
);

// remove later
if (!import.meta.hot.data.state) import.meta.hot.data.state = {};

startHotAppLoop(
    { hot: import.meta.hot },
    document.getElementById("app")!,
    store,
    Surface,
);

// this is required even though startHotAppLoop calls it too
if (import.meta.hot) import.meta.hot.accept();
