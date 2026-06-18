/// <reference types="vite/client" />

import { createAccessorModelProxy, Store } from "cx/data";
import { expr, startHotAppLoop } from "cx/ui";
import { Debug } from "cx/util";
import { Button, TextField } from "cx/widgets";
import { renderThemeVariables, defaultPreset } from "cx-theme-variables";

import "./tailwind.css";
import "./index.scss";

/**
 * Bridge the Telco DS tokens onto CxJS v26 widget theming (issue #5).
 *
 * Each semantic key points at a DS `@theme` token (a CSS custom property from
 * tailwind.css), so widgets inherit the DS look and follow light/dark mode at
 * runtime — the DS stays the single source of truth. The core mapping mirrors
 * the DS's own `CxTheme` collection (primary→accent, borderRadius→radius/sm,
 * fontSize→text-md, danger→danger/background); the remaining semantic keys
 * extend it where the DS left them unmapped.
 */
renderThemeVariables({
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
});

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
