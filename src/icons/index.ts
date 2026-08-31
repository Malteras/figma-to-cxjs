// Project DS-icon registry — side-effect registrations that OVERRIDE cx defaults.
//
// Grown lazily, one module per DS icon. REGISTRY-FIRST: before adding a file here,
// compare the DS glyph (canonical source: the DS "Icons" page, node `41:68` — the
// full Feather set at 16px) against cx's bundled default (`icon="calendar"`,
// `"drop-down"`, `"forward"`, `"check"`, …) — reuse the cx glyph when it already
// matches, and add an override module here ONLY when the DS glyph DIFFERS. See the
// icon-comparison rule in `.claude/figma-to-cxjs-mapping.md` (§6).
//
// `forward` + `drop-down` + `close` are GENERIC cx icons (Pagination; every dropdown /
// select / lookup / tree / menu; and every close/dismiss ✕ respectively), so overriding
// them adopts the DS Feather set app-wide — a deliberate choice, not per-widget-scoped.
//
// Imported once for its side effects from `src/index.tsx`.
import "./calendar";
import "./forward";
import "./drop-down";
import "./close";
// `chevrons-left` / `chevrons-right` are NEW names (cx ships no double-chevron), so
// these register rather than override — scoped to the Section collapse/expand buttons.
import "./chevrons-left";
import "./chevrons-right";
// `arrow-left` is a NEW name (cx ships none), a real DS icon ("Arrow left" `43:2827`
// on the Icons page `41:68`), so this registers rather than overrides — scoped to the
// Breadcrumbs back button. (The breadcrumb `/` separator is NOT a library icon — the
// only DS "Slash" `43:3239` is Feather's prohibited-circle ⊘ — so it is rendered as a
// literal "/" text character in the component, not registered here.)
import "./arrow-left";
// `alert-circle` is a NEW name (cx ships none), a real DS icon ("Alert circle"
// `43:2798` on the Icons page `41:68`), so this registers rather than overrides —
// the info/status glyph shown on every Toast variant.
import "./alert-circle";
// `check-circle` / `x-circle` (status glyphs) and `list` / `server` (node-type glyphs)
// are NEW names (cx ships none by these names), real DS icons on the Icons page `41:68`
// (`43:2879` / `43:3349` / `43:3083` / `43:3213`), so these register rather than
// override — the swappable glyphs demoed by the `StatusIcon` chip. None is used
// internally by a cx widget, so registering them has no app-wide side effect.
import "./check-circle";
import "./x-circle";
import "./list";
import "./server";
// `sort-asc` OVERRIDES cx's bundled grid column sort indicator (a filled arrow) with
// the DS Feather "Chevron up" (Icons page `41:68`). cx renders it only on the sorted
// column (rotated 180° for descending), so this is app-wide but affects only Grid sort.
import "./sort-asc";
// `check` OVERRIDES cx's stock filled tick with the DS Feather stroked "Check"
// (`43:2883`) — side-effect-free (no cx widget renders `icon="check"`: Checkbox draws its
// own inline mark, Radio only uses a `key="check"`). Scoped to the `Wizard` completed-step
// badge + `Timeline` `success` row. `circle` (`43:2903`) / `clock` (`43:2907`) are NEW
// names (cx ships neither), so they register rather than override — the `Timeline`
// `warning` / `default` status glyphs. (The `Timeline` `error` row reuses the existing DS
// `close` ✕ glyph.)
import "./check";
import "./circle";
import "./clock";
// `external-link` is a NEW name (cx ships none), a real DS icon ("External link"
// `43:2990` on the Icons page `41:68`), so this registers rather than overrides — the
// optional trailing glyph on the DS `Link` component. No cx widget renders it
// internally, so registering it has no app-wide side effect.
import "./external-link";
// `folder` is a NEW name (cx ships none), a real DS icon ("Folder" `43:3021` on the Icons
// page `41:68`), so this registers rather than overrides — the catalog shell's own aside
// nav puts it on a collapsible group header (a group = one DS page). Leaf rows carry NO
// glyph, mirroring the DS App Layout aside on the "Examples" page; they reserve the slot
// instead so every label shares one text column. No cx widget renders `folder`
// internally, so registering it has no app-wide side effect.
import "./folder";
// `sidebar` is a NEW name (cx ships none), a real DS icon ("Sidebar" `43:3231` on the
// Icons page `41:68`), so this registers rather than overrides — the App Layout header's
// navigation toggle. No cx widget renders `sidebar` internally, so registering it has no
// app-wide side effect.
import "./sidebar";
// `bell` is a NEW name (cx ships none), a real DS icon ("Bell" `43:2855` on the Icons
// page `41:68`), so this registers rather than overrides — the App Layout header's
// notifications button. No cx widget renders `bell` internally, so registering it has
// no app-wide side effect. (The DS also ships "Bell off" `43:2853`, unused so far.)
import "./bell";
// `search` OVERRIDES cx's bundled magnifier (a FILLED 32-grid glyph) with the DS Feather
// stroked "Search" (Icons page `41:68`). No cx widget renders `search` internally, so
// this is app-wide but reaches only explicit call sites — the Spotlight search button and
// the Button showcase's icon examples.
import "./search";
// `chevron-down` / `chevron-up` are NEW names, real DS icons on the Icons page `41:68`
// ("Chevron down" `43:2885` / "Chevron up" `43:2891`), so these register rather than
// override — the Panel Header's expand / collapse button. `chevron-down` is the SAME
// vector cx already gets via the `drop-down` override above; it is registered again
// under its DS name so a call site that means "chevron pointing down" can say so
// without borrowing cx's caret name. No cx widget reads either name internally, so
// registering them has no app-wide side effect.
import "./chevron-down";
import "./chevron-up";
// `package` / `table` / `compass` are NEW names (cx ships none of the three), real DS
// icons on the Icons page `41:68` ("Package" `43:3145` / "Table" `43:3261` / "Compass"
// `43:2933`), so these register rather than override — the leading glyphs on the product
// navigation's rows (Dashboard / Devices / everything else). Read off the DS App Layout
// as instantiated on a real screen (Service Orders `2391:6476`), where each Nav Item
// swaps this one icon slot; the nested rows under a group hide it entirely, so a child
// row carries no glyph. No cx widget renders any of the three internally, so registering
// them has no app-wide side effect.
import "./package";
import "./table";
import "./compass";
// `settings` is a NEW name (cx ships no gear), a real DS icon on the Icons page `41:68`
// ("Settings" `43:3215`), so this registers rather than overrides — the glyph on every
// row of the notifications panel (`2452:12593`). It is the DS's own placeholder there:
// the panel was drawn from the generic Menu Item and all four rows carry the same gear,
// which is not what a notification looks like (flagged to the designer, see
// `components/notifications-dropdown/model.ts`). No cx widget renders `settings`
// internally, so registering it has no app-wide side effect.
import "./settings";
// `filter` / `refresh-cw` / `columns` are NEW names (cx ships none of the three), real
// DS icons on the Icons page `41:68` ("Filter" `43:3013` / "Refresh cw" `43:3193` /
// "Columns" `43:2929`), so these register rather than override — the three icon-only
// buttons on the table action bar (`318:2219`). `columns` is a DIFFERENT glyph from the
// already-registered `sidebar`: the divider sits in the middle, not a third of the way
// in. No cx widget renders any of the three internally, so registering them has no
// app-wide side effect.
import "./filter";
import "./refresh-cw";
import "./columns";
// `maximize` is a NEW name (cx ships none), a real DS icon ("Maximize" `43:3101` on the
// Icons page `41:68`), so this registers rather than overrides — the expand button in the
// table filter panel's header (`1852:2729`). No cx widget renders `maximize` internally,
// so registering it has no app-wide side effect. (The panel's ✕ reuses the already-
// overridden DS `close` glyph.)
import "./maximize";
