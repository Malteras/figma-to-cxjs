// Project DS-icon registry — side-effect registrations that OVERRIDE cx defaults.
//
// Grown lazily, one module per DS icon. REGISTRY-FIRST: before adding a file here,
// compare the DS glyph against cx's bundled default (`icon="calendar"`,
// `"drop-down"`, `"check"`, …) — reuse the cx glyph when it already matches, and add
// an override module here ONLY when the DS glyph DIFFERS. See the icon-comparison
// rule in `.claude/figma-to-cxjs-mapping.md` (§6).
//
// Imported once for its side effects from `src/index.tsx`.
import "./calendar";
