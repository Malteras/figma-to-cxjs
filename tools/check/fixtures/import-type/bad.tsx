/**
 * Fixture: violates CHECKLIST.md item 14 — `import type`. The stock
 * `@typescript-eslint/consistent-type-imports` rule catches it. Exists to be caught.
 */
import type { Record } from "cx/data";

export const bad: Record | null = null;
