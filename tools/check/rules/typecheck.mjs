import { statSync } from "node:fs";
import path from "node:path";

import ts from "typescript";

/**
 * The TypeScript compiler, run behind the same checker seam as eslint and stylelint.
 *
 * **Scope is the whole project, not the changed files.** TypeScript has to build the whole
 * program before it can typecheck anything in it — types flow across imports — so narrowing
 * the answer to the diff saves no work at all; it only throws output away. And the output it
 * throws away is the valuable half: change a type in one file and the breakage lands in a
 * second file the diff never mentions, which a diff-scoped run would report as clean. A type
 * error in an untouched file is still a type error, and this project is small enough that
 * saying so on every run costs seconds, not minutes.
 *
 * That makes it a **cross-file** rule by the checker's own definition, so it runs in
 * whole-diff mode only. In the edit-time hook's single-file mode it steps aside: asked about
 * one file it would answer about a hundred and seventy others, none of which anybody just
 * touched, and it would spend nine seconds doing it after every keystroke-sized edit.
 *
 * It carries no fixture pair either, and `wholeProject` is how it says so. Every other rule
 * proves itself against a deliberately-broken sample file kept in the tree; a sample that
 * fires *this* rule would have to be a broken file inside the project, which fails the run
 * for everyone forever. So the sample is written, used and deleted inside its test instead —
 * which also proves the rule sees a file the caller never named.
 *
 * The compiler is invoked through its own API rather than by spawning `tsc`, for the reason
 * the eslint and stylelint layers use theirs: the run happens in-process, and what the
 * program actually read is available afterwards, so coverage is a number the rule reports
 * rather than one the report infers.
 */

/**
 * The last program built, with the modification times it was built from.
 *
 * Rebuilding costs most of ten seconds, and a run asks several rules about the same tree, so
 * an unchanged tree must not pay for it twice. Keyed by every root file's mtime and by the
 * root list itself — a new file changes the list, an edited one changes its stamp. Same
 * contract as the two lint layers: a file rewritten between two calls in one process (an
 * editor hook, a test) is read again, never served stale. Serving a stale program would
 * report a file that has just been broken as passing, which is the one outcome this whole
 * exercise exists to prevent.
 */
let cached = null;

/** Reads `tsconfig.json` and expands it into the root files and compiler options. */
function configure(root) {
    const configPath = path.join(root, "tsconfig.json");
    const { config, error } = ts.readConfigFile(configPath, ts.sys.readFile);
    if (error) return { configPath, errors: [error], fileNames: [], options: {} };

    const { errors, fileNames, options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
    return { configPath, errors, fileNames, options };
}

/** A fingerprint of the tree: every root file and when it last changed. */
function stamp(fileNames) {
    return fileNames
        .map((file) => `${file}:${statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0}`)
        .join("\n");
}

/** Builds the program, or hands back the one already built from this exact tree. */
function programFor(root) {
    const { configPath, errors, fileNames, options } = configure(root);
    const key = `${root}\n${stamp(fileNames)}`;

    if (cached?.key !== key) {
        cached = {
            key,
            configPath,
            errors,
            program: ts.createProgram(fileNames, { ...options, noEmit: true }),
        };
    }

    return cached;
}

/** A path as git prints it — forward slashes — whatever the platform separator is. */
const relative = (root, file) => path.relative(root, file).replaceAll("\\", "/");

/**
 * Where a diagnostic points, as a repo-relative path and a 1-based line. A diagnostic with
 * no file is one about the configuration itself, so it is pinned to `tsconfig.json`.
 */
function locate(diagnostic, root, fallback) {
    if (!diagnostic.file) return { file: relative(root, fallback), line: 1 };

    return {
        file: relative(root, diagnostic.file.fileName),
        line: diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1,
    };
}

/**
 * One message on one line. The compiler nests an explanation under its headline for anything
 * involving an overload, and the report gives a finding a single line — so the chain is
 * flattened with spaces rather than the newlines `tsc` would print.
 */
const say = (diagnostic) =>
    `TS${diagnostic.code}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`;

const typecheck = {
    id: "typecheck",
    title: "the TypeScript compiler, over the whole project",
    crossFile: true,
    wholeProject: true,

    // A stylesheet cannot change what typechecks, so a diff of nothing but SCSS must not pay
    // for a program. Anything typed triggers the whole-project run — and so does the
    // compiler's own configuration, which decides what typechecks at all.
    appliesTo: (file) =>
        file.endsWith(".ts") ||
        file.endsWith(".tsx") ||
        file.replaceAll("\\", "/") === "tsconfig.json",

    async run(_files, { root }) {
        const { configPath, errors, program } = programFor(root);

        // A tsconfig the compiler could not read is not a clean bill of health: nothing was
        // checked. It is reported the same way a broken file is, so it cannot pass in silence.
        const diagnostics = [...errors, ...ts.getPreEmitDiagnostics(program)];

        const findings = diagnostics
            .filter((d) => d.category !== ts.DiagnosticCategory.Suggestion)
            .map((d) => ({
                ruleId: typecheck.id,
                ...locate(d, root, configPath),
                message: say(d),
                // The compiler's own warning tier is the checker's: advice, exit code
                // untouched. An error stays a failure by omission.
                ...(d.category === ts.DiagnosticCategory.Warning ? { severity: "warning" } : {}),
            }));

        // What the compiler actually read, minus the type definitions it pulled in along the
        // way — the report's promise is a count of files a person wrote, not of `.d.ts`
        // shipped by a dependency.
        const examined = program
            .getSourceFiles()
            .filter((file) => !file.isDeclarationFile && !file.fileName.includes("/node_modules/"))
            .map((file) => relative(root, file.fileName));

        return { findings, examined };
    },
};

/** The typecheck, alone — one rule, and it is the whole compiler. */
export const typecheckRules = [typecheck];
