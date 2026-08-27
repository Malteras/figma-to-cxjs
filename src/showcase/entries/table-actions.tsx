import { createModel } from "cx/data";
import { ChildNode, createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { TableActions } from "../../components/table-actions";

/**
 * Demo-only store. Each strip on this page gets its own search text and its own pressed
 * flags — sharing them would make two independent demos move together, which would read
 * as a bug in the component.
 */
const { $page } = createModel<{
    $page: {
        /** search text for the full-strip demo */
        fullQuery: string;
        /** filter panel open flag for the full-strip demo */
        fullFilterOpen: boolean;
        /** side panel open flag for the full-strip demo */
        fullPanelOpen: boolean;
        /** search text for the Devices demo */
        devicesQuery: string;
        /** filter panel open flag for the Devices demo */
        devicesFilterOpen: boolean;
    };
}>();

/**
 * The label on the Device Templates demo's middle spot.
 *
 * Deliberately NOT the component's default label: three strips are on this page at once,
 * and a spot's label has to be unique per screen or the strips fight over one piece of
 * content and only the last one to claim it shows anything.
 */
const templatesContent = "showcase-templates-actions";

/** One demo block on this page: a small heading, a line of prose, then the strip on a pane. */
interface DemoProps {
    /** the small uppercase heading above the demo */
    title: string;
    /** the sentence explaining what the demo shows */
    note: string;
    /** the strip itself, plus anything that fills its middle */
    children?: ChildNode | ChildNode[];
}

/**
 * Local layout for one demo block. Three of these sit on the page and they only differ in
 * their words and their strip, so the shared markup lives here rather than being written
 * out three times.
 *
 * The pane under each strip is not part of the component — the strip has no fill of its
 * own and inherits whatever it is dropped on, so the demos put it on a plain surface the
 * way a real screen would.
 */
const Demo = createFunctionalComponent(({ title, note, children }: DemoProps) => (
    <section class="flex flex-col gap-3">
        <h2
            class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle"
            text={title}
        />
        <p class="text-sm text-global-text-subtle" text={note} />
        <div class="bg-surface-background rounded-md p-4">{children}</div>
    </section>
));

/**
 * Showcase for the Telco DS **"Table Actions"** (node `318:2219`, inside the `Table`
 * `138:344`) — the strip of controls above a table's column headers.
 *
 * Three demos, because the point of the component is that it is not one strip: the DS
 * draws all five parts, and the two screens that need it next each want a different
 * subset. Every strip below is the same component with different switches.
 *
 * The filter and panel buttons are wired to real flags so their filled, pressed look can
 * be seen — that is the look the DS draws on the filter button while its filter panel
 * hangs open. The filter panel itself is not part of this component; the DS models it as
 * variants of the whole `Table` and it is a later pass.
 */
export const TableActionsShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-4xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Table Actions</h1>
            <p class="text-sm text-global-text-subtle">
                The strip above a table’s column headers: a search box, a filter button, a
                free middle area the page fills, a refresh button and a button that opens
                the side panel. Every part can be switched off on its own, and switching
                one off leaves no gap behind it.
            </p>
        </header>

        <Demo
            title="All five parts — the node’s own arrangement"
            note="Nothing is put in the middle here, so the two right-hand buttons sit at the far end with nothing but empty space between them and the filter button. Click the filter or the panel button to see the filled, pressed look."
        >
            <TableActions
                query={$page.fullQuery}
                filterOpen={$page.fullFilterOpen}
                panelOpen={$page.fullPanelOpen}
                onFilter={(_e, { store }) => store.toggle($page.fullFilterOpen)}
                onPanelToggle={(_e, { store }) => store.toggle($page.fullPanelOpen)}
            />
        </Demo>

        <Demo
            title="Devices — search and filter on, nothing in the middle"
            note="The arrangement the Devices list asks for: search and filter on, the middle left empty, refresh on and the side-panel button off. With that button gone, refresh takes the right end on its own and the row still closes up."
        >
            <TableActions
                query={$page.devicesQuery}
                searchPlaceholder="Search devices"
                showPanelToggle={false}
                filterOpen={$page.devicesFilterOpen}
                onFilter={(_e, { store }) => store.toggle($page.devicesFilterOpen)}
            />
        </Demo>

        <Demo
            title="Device Templates — no search, no filter, two buttons in the middle"
            note="The other arrangement: both left-hand controls off, and the screen’s own two actions dropped into the middle by name. They start at the left edge of the strip, exactly where the search box would have been."
        >
            <TableActions
                showSearch={false}
                showFilter={false}
                contentName={templatesContent}
            />

            {/*
                The middle is filled by NAME, not by handing the strip markup — so the
                strip never has to know what a screen wants to put there. The two buttons
                are drawn as plain Neutral buttons: which DS look these two specific
                actions get is the Device Templates screen's business (#34), not this
                component's.
            */}
            <div putInto={templatesContent} class="flex gap-2">
                <Button text="New Device Template" />
                <Button text="Start modeling wizard" />
            </div>
        </Demo>
    </div>
));
