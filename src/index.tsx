/// <reference types="vite/client" />

import { createAccessorModelProxy, Store } from "cx/data";
import { expr, startHotAppLoop } from "cx/ui";
import { Debug } from "cx/util";
import { Button, TextField } from "cx/widgets";
import { renderThemeVariables, defaultPreset } from "cx-theme-variables";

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
 *    static DS layer authoritative. Keys the DS does NOT cover (grid/chart/slider/
 *    progressBar/button hover-active state-mix/radio size/…) stay on defaultPreset.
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
    // Extensions — semantic keys the DS CxTheme collection leaves unmapped
    accentColor: "var(--color-accent-background)",
    warningColor: "var(--color-warrning-background)",
    successColor: "var(--color-positive-background)",
    textColor: "var(--color-global-text)",
    backgroundColor: "var(--color-canvas-background)",
    surfaceColor: "var(--color-surface-background)",
    borderColor: "var(--color-global-border)",
    // Elevation — mirrors the DS cx/* box-shadow effect styles onto the matching
    // elevation step. The remaining shadow keys cascade via defaultPreset's own
    // var() refs (toast/tooltip→overlay, switch→box-shadow, slider→button).
    boxShadow: "var(--shadow-30)", // DS cx/section + general resting
    buttonBoxShadow: "var(--shadow-30)", // DS cx/button/box-shadow
    buttonHoverBoxShadow: "var(--shadow-40)", // DS cx/button/hover-box-shadow
    overlayBoxShadow: "var(--shadow-50)", // DS cx/overlay/box-shadow
    sectionBoxShadow: "var(--shadow-30)", // DS cx/section/box-shadow
};

/**
 * DS-covered per-widget keys — their values live in the static `--cx-*` token
 * layer in tailwind.css. Stripping them from the preset means renderThemeVariables
 * does not re-emit (and override) them at runtime, so the DS layer wins. Mirrors
 * the DS `Components` collection 1:1 onto `cx-theme-variables`' variableMap names.
 */
const dsCoveredWidgetKeys = [
    "buttonBackgroundColor", "buttonColor", "buttonBorderColor", "buttonFontSize",
    "buttonLineHeight", "buttonPaddingX", "buttonPaddingY", "buttonBorderWidth",
    "buttonFontWeight", "buttonBorderRadius", "listItemPaddingX", "listItemPaddingY",
    "menuItemPaddingX", "menuItemPaddingY", "tooltipBackgroundColor", "tooltipBorderColor",
    "tooltipFontSize", "tooltipPadding", "tooltipBorderWidth", "tooltipBorderRadius",
    "tooltipArrowSize", "tooltipColor", "tooltipErrorBackgroundColor", "tooltipErrorBorderColor",
    "tooltipErrorColor", "toastBackgroundColor", "toastBorderColor", "toastBorderWidth",
    "toastBorderRadius", "toastPadding", "windowBorderColor", "windowBorderWidth",
    "windowBackgroundColor", "windowColor", "windowFontSize", "windowHeaderColor",
    "windowHeaderBackgroundColor", "windowHeaderPadding", "windowHeaderMargin", "windowHeaderFontSize",
    "windowHeaderFontWeight", "windowHeaderBorderWidth", "labelPaddingY", "labelPaddingX",
    "labelFontSize", "labelFontFamily", "labelFontWeight", "labelLineHeight",
    "labelColor", "placeholderColor", "inputWidth", "inputColor",
    "inputBackgroundColor", "inputBorderColor", "inputFontSize", "inputLineHeight",
    "inputBorderWidth", "inputTagBackgroundColor", "inputTagFontSize", "inputTagSpacing",
    "inputTagBorderRadius", "inputTagBorderWidth", "inputTagPadding", "checkboxSize",
    "checkboxCheckedBackgroundColor", "checkboxCheckedBorderColor", "checkboxCheckedColor", "radioCheckedBorderColor",
    "radioCheckedColor", "switchAxisSize", "switchAxisBackgroundColor", "switchRangeBackgroundColor",
    "switchHandleSize", "switchWidth", "switchHandleBackgroundColor", "switchHandleBorderColor",
    "calendarBorderWidth", "calendarPadding", "calendarHeaderFontWeight", "calendarBackgroundColor",
    "calendarHeaderBackgroundColor", "calendarDayPaddingX", "calendarDayPaddingY", "calendarDayLineHeight",
    "calendarDayFontSize", "dateTimePickerBorderWidth", "dateTimePickerBackgroundColor", "dateTimePickerPadding",
    "wheelBorderWidth", "wheelBorderColor", "wheelOptionPaddingX", "wheelOptionPaddingY",
    "monthPickerBorderWidth", "monthPickerBackgroundColor", "monthPickerPadding", "monthPickerYearFontWeight",
    "monthPickerQuarterColor", "monthPickerCellLineHeight", "monthPickerFontSize", "monthPickerWidth",
    "monthPickerCellFontSize", "monthPickerCellPadding", "monthPickerYearFontSize", "monthPickerYearColor",
    "sectionBorderWidth", "sectionBackgroundColor", "sectionHeaderPadding", "sectionHeaderMargin",
    "sectionColor", "sectionBorderRadius", "sectionHeaderFontWeight", "sectionBorderColor",
    "dropdownPadding", "dropdownBorderWidth",
] as const;

for (const key of dsCoveredWidgetKeys) delete themePreset[key];

renderThemeVariables(themePreset);

Debug.enable("app-data");

interface Model {
    name: string;
    theme: "light" | "dark";
}

const store = new Store<Model>();

const m = createAccessorModelProxy<Model>();

/**
 * Toggle the active color mode by setting `data-theme` on <html> — the same hook
 * `tailwind.css` keys off (`[data-theme="dark"]` turns dark on; `[data-theme="light"]`
 * suppresses the OS `prefers-color-scheme` dark rule). One attribute covers both
 * directions. `theme` in the store keeps the button label in sync.
 */
const App = (
    <div>
        <div class="fixed top-4 right-4 z-10">
            <Button
                text={expr(m.theme, (theme) =>
                    theme === "dark" ? "☀ Light mode" : "🌙 Dark mode",
                )}
                onClick={(e, { store }) => {
                    let theme = store.get(m.theme) === "dark" ? "light" : "dark";
                    store.set(m.theme, theme);
                    document.documentElement.dataset.theme = theme;
                }}
            />
        </div>
        <div class="p-16 m-8 border border-global-border rounded-md bg-surface-background text-global-text shadow-30">
            <h1 class="font-bold text-5xl">CxJS Vite App</h1>
            <p class="mt-4">
                Hello{" "}
                <span
                    text={expr(m.name, (name) => name ?? "Unnamed Explorer")}
                />
                !
            </p>
            <div class="mt-5">
                <TextField value={m.name} placeholder="Enter your name" />
            </div>
            <div class="mt-5">
                <Button
                    onClick={(e, { store }) =>
                        alert("Hello " + store.get(m.name))
                    }
                    disabled={expr(m.name, (name) => !name)}
                >
                    Click Me
                </Button>
            </div>
        </div>
    </div>
);

// remove later
if (!import.meta.hot.data.state) import.meta.hot.data.state = {};

startHotAppLoop(
    { hot: import.meta.hot },
    document.getElementById("app")!,
    store,
    App,
);

// this is required even though startHotAppLoop calls it too
if (import.meta.hot) import.meta.hot.accept();
