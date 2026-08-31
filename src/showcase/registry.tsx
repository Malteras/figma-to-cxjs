import { CxFunctionalComponent } from "cx/ui";
import { AccordionShowcase } from "./entries/accordion";
import { AlertShowcase } from "./entries/alert";
import { AvatarShowcase } from "./entries/avatar";
import { BreadcrumbsShowcase } from "./entries/breadcrumbs";
import { ButtonShowcase } from "./entries/button";
import { CheckboxShowcase } from "./entries/checkbox";
import { DateFieldShowcase } from "./entries/datefield";
import { DateTimeFieldShowcase } from "./entries/datetimefield";
import { DropdownShowcase } from "./entries/dropdown";
import { InputShowcase } from "./entries/input";
import { LinkShowcase } from "./entries/link";
import { ListShowcase } from "./entries/list";
import { LookupFieldShowcase } from "./entries/lookupfield";
import { MenuShowcase } from "./entries/menu";
import { MonthFieldShowcase } from "./entries/monthfield";
import { NavShowcase } from "./entries/nav";
import { NotificationsShowcase } from "./entries/notifications";
import { PaginationShowcase } from "./entries/pagination";
import { PanelHeaderShowcase } from "./entries/panel-header";
import { RadioShowcase } from "./entries/radio";
import { SearchButtonShowcase } from "./entries/search-button";
import { SearchOverlayShowcase } from "./entries/search-overlay";
import { SectionShowcase } from "./entries/section";
import { SliderShowcase } from "./entries/slider";
import { SwitchShowcase } from "./entries/switch";
import { TabbarShowcase } from "./entries/tabbar";
import { TableShowcase } from "./entries/table";
import { TableActionsShowcase } from "./entries/table-actions";
import { TableFilterPanelShowcase } from "./entries/table-filter-panel";
import { TableFooterShowcase } from "./entries/table-footer";
import { TableRowHeightShowcase } from "./entries/table-row-height";
import { StatusIconShowcase } from "./entries/statusicon";
import { WizardShowcase } from "./entries/wizard";
import { TimelineShowcase } from "./entries/timeline";
import { TagShowcase } from "./entries/tag";
import { ToastShowcase } from "./entries/toast";
import { TooltipShowcase } from "./entries/tooltip";
import { UserMenuShowcase } from "./entries/user-menu";
import { WindowShowcase } from "./entries/window";

/**
 * One entry in the component catalog. A single registry drives both the aside
 * nav (left) and the content area (right), so adding a DS component to the
 * showcase is a one-line append here plus its `entries/<name>.tsx` component.
 */
export interface ShowcaseEntry {
    /** unique id, used as the active-selection key */
    id: string;
    /** label shown in the nav */
    label: string;
    /** top-level nav section — rendered as a `NavTitle` header */
    section: string;
    /**
     * The Figma DS page/section this component was migrated from (the headings in
     * `.claude/figma-to-cxjs-mapping.md`). Entries sharing one become a collapsible
     * `NavGroup`; a page with a single entry stays a loose row, so the nav mirrors
     * the DS file's own grouping without inventing one-item folders.
     */
    dsPage: string;
    /** the showcase component rendered (visible-gated) when this entry is active */
    component: CxFunctionalComponent;
}

/**
 * One row of the nav tree: either a loose entry or a collapsible group of them.
 * A discriminated union, so the renderer picks `NavItem` vs `NavGroup` on `kind`.
 */
export type ShowcaseNavNode =
    | { kind: "item"; entry: ShowcaseEntry }
    | { kind: "group"; label: string; items: ShowcaseEntry[] };

/** A top-level nav section (`NavTitle` header) plus its rows. */
export interface ShowcaseNavSection {
    section: string;
    nodes: ShowcaseNavNode[];
}

/**
 * The catalog. Grown one DS component at a time (per the per-component
 * discovery pass) — append an entry as each component lands.
 *
 * `dsPage` is the Figma page/section the component was read from, so the nav
 * folds together exactly what the DS file folds together (Form Elements,
 * Calendar, Overlay, …). Entry ORDER still wins: a group appears at its first
 * member's position and pulls the later members up into it (Slider joins Form
 * Elements, Alert/Tag/Status Icon join Toast's page).
 */
export const showcaseEntries: ShowcaseEntry[] = [
    { id: "button", label: "Button", section: "Components", dsPage: "Buttons", component: ButtonShowcase },
    { id: "accordion", label: "Accordion", section: "Components", dsPage: "Accordions", component: AccordionShowcase },
    { id: "checkbox", label: "Checkbox", section: "Components", dsPage: "Form Elements", component: CheckboxShowcase },
    { id: "radio", label: "Radio button", section: "Components", dsPage: "Form Elements", component: RadioShowcase },
    { id: "switch", label: "Switch button", section: "Components", dsPage: "Form Elements", component: SwitchShowcase },
    { id: "input", label: "Input Field", section: "Components", dsPage: "Form Elements", component: InputShowcase },
    { id: "lookupfield", label: "Select Field", section: "Components", dsPage: "Form Elements", component: LookupFieldShowcase },
    { id: "datefield", label: "DateField", section: "Components", dsPage: "Calendar", component: DateFieldShowcase },
    { id: "monthfield", label: "MonthField", section: "Components", dsPage: "Calendar", component: MonthFieldShowcase },
    { id: "datetimefield", label: "DateTimeField", section: "Components", dsPage: "Calendar", component: DateTimeFieldShowcase },
    { id: "slider", label: "Slider", section: "Components", dsPage: "Form Elements", component: SliderShowcase },
    { id: "list", label: "List", section: "Components", dsPage: "List", component: ListShowcase },
    { id: "menu", label: "Menu Item", section: "Components", dsPage: "Menu", component: MenuShowcase },
    { id: "nav", label: "Aside Nav", section: "Components", dsPage: "Navigation", component: NavShowcase },
    { id: "link", label: "Link", section: "Components", dsPage: "Navigation", component: LinkShowcase },
    { id: "window", label: "Window", section: "Components", dsPage: "Overlay", component: WindowShowcase },
    { id: "dropdown", label: "Dropdown", section: "Components", dsPage: "Overlay", component: DropdownShowcase },
    { id: "section", label: "Section & Card", section: "Components", dsPage: "Section & Card", component: SectionShowcase },
    { id: "pagination", label: "Pagination", section: "Components", dsPage: "Pagination", component: PaginationShowcase },
    { id: "tabbar", label: "Tabbar", section: "Components", dsPage: "Tabbar", component: TabbarShowcase },
    { id: "tooltip", label: "Tooltip", section: "Components", dsPage: "Tooltips", component: TooltipShowcase },
    { id: "toast", label: "Toast", section: "Components", dsPage: "Alerts, Tag & Toasts", component: ToastShowcase },
    { id: "breadcrumbs", label: "Breadcrumb", section: "Components", dsPage: "Breadcrumbs", component: BreadcrumbsShowcase },
    { id: "alert", label: "Alert", section: "Components", dsPage: "Alerts, Tag & Toasts", component: AlertShowcase },
    { id: "tag", label: "Tag", section: "Components", dsPage: "Alerts, Tag & Toasts", component: TagShowcase },
    { id: "avatar", label: "Avatar", section: "Components", dsPage: "Avatars", component: AvatarShowcase },
    { id: "statusicon", label: "Status Icon", section: "Components", dsPage: "Alerts, Tag & Toasts", component: StatusIconShowcase },
    { id: "table", label: "Table", section: "Components", dsPage: "Table", component: TableShowcase },
    { id: "table-actions", label: "Table Actions", section: "Components", dsPage: "Table", component: TableActionsShowcase },
    { id: "table-footer", label: "Table Footer", section: "Components", dsPage: "Table", component: TableFooterShowcase },
    { id: "table-filter-panel", label: "Table Filter Panel", section: "Components", dsPage: "Table", component: TableFilterPanelShowcase },
    { id: "wizard", label: "Wizard", section: "Components", dsPage: "Wizard", component: WizardShowcase },
    { id: "timeline", label: "Timeline", section: "Components", dsPage: "Wizard", component: TimelineShowcase },
    { id: "notifications", label: "Notifications", section: "Components", dsPage: "Layout", component: NotificationsShowcase },
    // Nav label keeps the Figma name ("Spotlight"); the code is named after the widget it
    // is actually made of (`SearchButton`) — see components/search-button/model.ts.
    { id: "search-button", label: "Spotlight", section: "Components", dsPage: "Layout", component: SearchButtonShowcase },
    // The panel that button opens. Nav label keeps the Figma name ("Spotlight Modal");
    // the code is named after what it is — see components/search-overlay/model.ts.
    { id: "search-overlay", label: "Spotlight Modal", section: "Components", dsPage: "Layout", component: SearchOverlayShowcase },
    // The DS layer is misspelled "User Manu"; the typo is not carried anywhere the user
    // can see it — the model doc records the DS spelling for traceability instead.
    { id: "user-menu", label: "User Menu", section: "Components", dsPage: "Layout", component: UserMenuShowcase },
    { id: "panel-header", label: "Panel Header", section: "Components", dsPage: "Page Header", component: PanelHeaderShowcase },
    // "Proposals" — code-only studies that are NOT DS components yet. They exist to be
    // reviewed against the real DS and taken back INTO Figma, so they sit in their own
    // nav section rather than pretending to be part of the shipped catalog.
    { id: "table-row-height", label: "Table row height", section: "Proposals", dsPage: "Table", component: TableRowHeightShowcase },
];

/**
 * The nav tree, built once at module load from the static registry (build-time
 * data — not reactive store data).
 *
 * Two passes: bucket entries by `section` → `dsPage`, preserving first-seen
 * order at both levels, then flatten every single-entry DS page back into a
 * loose row. That last step is what keeps the nav honest — a collapsible folder
 * holding one item is noise, so only DS pages that really ship several
 * components (Form Elements, Calendar, …) become groups.
 */
export const showcaseNavSections: ShowcaseNavSection[] = showcaseEntries
    .reduce((sections, entry) => {
        let section = sections.find((s) => s.section === entry.section);
        if (!section) {
            section = { section: entry.section, nodes: [] };
            sections.push(section);
        }
        let group = section.nodes.find(
            (n): n is Extract<ShowcaseNavNode, { kind: "group" }> =>
                n.kind === "group" && n.label === entry.dsPage,
        );
        if (!group) {
            group = { kind: "group", label: entry.dsPage, items: [] };
            section.nodes.push(group);
        }
        group.items.push(entry);
        return sections;
    }, [] as ShowcaseNavSection[])
    .map((section) => ({
        section: section.section,
        nodes: section.nodes.map((node) =>
            node.kind === "group" && node.items.length === 1
                ? ({ kind: "item", entry: node.items[0] } as ShowcaseNavNode)
                : node,
        ),
    }));
