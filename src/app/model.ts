import { createModel } from "cx/data";
// ChildNode comes from `cx/ui` (the BUILD copy), NOT `cx/src/core` — the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { ChildNode } from "cx/ui";

/**
 * One row of the address table in `routes.tsx` — an address and the screen it opens.
 *
 * There is no `label` here on purpose. The sidebar's row label and the screen's own
 * title are separate strings that must not be derived from one another (the DS sidebar
 * says "Device" where the screen it opens calls itself "Device Templates"), and the
 * crumb trail is written by the screen itself into one of the frame's named spots
 * (`./content-names.ts`). A label on the route would quietly become the one place both are
 * read from.
 */
export interface AppRoute {
    /** the address pattern, e.g. `~/devices/:deviceId` — always `~/`-prefixed */
    path: string;
    /**
     * The screen at this address. It draws nothing where the table sits: each of its
     * pieces is tagged with the name of a spot in the frame (`./content-names.ts`), and the
     * frame draws it there.
     *
     * **The trap:** a screen that forgets the tag is not a type error and not a warning
     * — it renders nowhere, and the main pane is simply blank. The type cannot catch it,
     * because #31 chose not to fix the list of spots onto the route (a screen decides
     * for itself which ones it fills, and how many). #45 made it much less likely: every
     * screen is its own file now, and the tag on the one piece they all share — the
     * stand-in body — is written inside that shared piece rather than copied into each
     * file (`src/components/placeholder`).
     */
    content: ChildNode;
}

/**
 * Store model for the **product app surface** — the second surface in this repo,
 * alongside the component catalog (`src/showcase`).
 *
 * `url` and `hash` sit at the root rather than under a page key because they are not
 * page state: `History.connect` (wired in `src/index.tsx`) owns them, writing the
 * browser's address into `url` on every navigation and on the back button. Every
 * `Route` reads that one binding. Nothing else may write it — navigation goes through
 * `Link`/`History`, which update the address bar and the store together.
 *
 * The catalog keeps its own model (`showcase/model.ts`, `$page`); the two are separate
 * models over one store, which is why the store in `src/index.tsx` is typed as both.
 */
export interface AppModel {
    /**
     * The current address, `~/`-relative and without the `#anchor` fragment — e.g.
     * `~/devices/codaxy-lab-vsim01`. Written by `History`, read by every `Route`.
     *
     * There is deliberately no companion `hash` key. `History` can bind the `#anchor`
     * fragment too, but that is the jump-to-anchor fragment and **not** a routing mode
     * — binding it would invite exactly the hash-router mistake #31 rejected. The
     * catalog's `#/…` links keep working untouched; they mirror store state and never
     * reach the router.
     */
    url: string;
    $app: {
        /**
         * App Layout sidebar hidden/shown — the DS `Navigation State` variant as a
         * boolean. Owned at app level rather than privately by the layout for the same
         * reason the catalog owns its copy: every region of `AppLayout` is a slot
         * filled from this store, so an isolated sub-store would cut those slots off.
         */
        navCollapsed: boolean;
        /**
         * App Layout floating navigation panel open/closed — the DS `In Dropdown`
         * state. Only meaningful while {@link AppModel.$app.navCollapsed} is set.
         */
        navPanelOpen: boolean;
        /**
         * The header bell's panel, open or closed (#46).
         *
         * It sits here rather than inside the bell for the same reason every other flag
         * on this list does: a component that owns its open state privately gets an
         * isolated sub-store, and everything inside it — including the unread dot's own
         * binding — stops being able to see this model. Keeping the flag here also means
         * something other than a click can reach it later (a keyboard shortcut, or
         * closing the panel on navigation).
         */
        notificationsOpen: boolean;
        /**
         * The search panel, open or closed (#47).
         *
         * Here rather than inside the panel for the same reason every other flag on this
         * list is: a component that owns its open state privately gets an isolated
         * sub-store, and the button that opens it lives somewhere else entirely — up in
         * the header strip, while the panel floats over the middle of the page. One flag
         * in the app's own store is what lets those two find each other, and it is also
         * what a keyboard shortcut would reach for when the button's "⌘K" hint is made
         * real.
         */
        searchOpen: boolean;
        /**
         * What has been typed into the search panel (#47).
         *
         * Kept beside the open flag rather than inside the panel because the moment
         * anything real is searched, whatever does the searching has to be able to read
         * it. Nothing reads it today — there is no backend and no data here, and results
         * are explicitly out of scope — so it goes in and comes back out again when
         * "Clear" is pressed, and nothing else happens.
         */
        searchQuery: string;
        /**
         * Open/closed flag for each collapsible group in the sidebar — today just
         * Resource modeling, the only group the DS draws.
         *
         * This has to live in the app's own store rather than inside the group, and
         * that is not a style preference. A `NavGroup` left to own its flag privately
         * gets an isolated sub-store, and its rows can no longer see the surrounding
         * model at all — which for these rows means `url` reads back undefined and the
         * highlight silently never fires. Handing the group a flag from here keeps its
         * rows in this store, where `url` is.
         *
         * Starts open, which is how the DS draws it on every screen. The user may shut
         * it; navigating to a child does not force it back open, because fighting a
         * deliberate collapse is worse than a highlight you have to expand to see.
         */
        navGroups: {
            /** Resource modeling — holds the Device and VPN IDs rows */
            resourceModeling: boolean;
        };
    };
}

export const $m = createModel<AppModel>();
