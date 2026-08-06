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
        /**
         * Open/closed flag per collapsible nav group, keyed by DS page label.
         *
         * The flags live here rather than inside each `NavGroup` because an
         * uncontrolled group wraps its rows in a `PrivateStore`, which would cut
         * those rows off from `active` above. Passing `expanded` keeps the whole
         * nav on one store; groups still open independently.
         */
        expandedGroups: Record<string, boolean>;
        /**
         * App Layout sidebar hidden/shown — the DS `Navigation State` variant as a
         * boolean. Owned here rather than privately by the layout: every region of
         * `AppLayout` is a slot filled from this store, so an isolated sub-store would
         * cut the nav rows off from `active` above.
         */
        navCollapsed: boolean;
        /**
         * App Layout floating navigation panel open/closed — the DS `In Dropdown`
         * state. Owned here for the same reason `navCollapsed` is: the panel holds
         * the very nav rows that read `active` above.
         */
        navPanelOpen: boolean;
        /** active color mode, mirrored onto `<html data-theme>` */
        theme: "light" | "dark";
    };
}

export const { $page } = createModel<ShowcaseModel>();
