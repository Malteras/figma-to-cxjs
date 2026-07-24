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
