import { defineConfig } from "vitest/config";

/**
 * The checker tests shell out to eslint, whose first pass in a fresh process (config load,
 * parser init) alone can exceed vitest's default 5s per-test budget on this machine. The
 * budget is raised for everything rather than per-test, so a new test that touches eslint
 * does not flake until someone remembers the annotation.
 */
export default defineConfig({
    test: {
        testTimeout: 60000,
        hookTimeout: 60000,
    },
});
