import { createModel } from "cx/data";

/**
 * Store model for the component-catalog showcase shell.
 *
 * `active` is the currently-selected catalog entry (its id matches a
 * `ShowcaseEntry.id` in `registry.tsx`); `theme` mirrors the active color mode
 * onto `<html data-theme>` so the DS light/dark tokens follow the toggle.
 */
export interface ShowcaseModel {
    $page: {
        /** id of the selected catalog entry — drives nav highlight + visible content */
        active: string;
        /** active color mode, mirrored onto `<html data-theme>` */
        theme: "light" | "dark";
    };
}

export const { $page } = createModel<ShowcaseModel>();
