import { execFileSync } from "node:child_process";

/**
 * Everything that differs from `HEAD` — staged, unstaged, and new files that git is not
 * tracking yet. A brand-new component is exactly the case worth catching, and it does not
 * appear in `git diff` at all until it is added, so untracked files are collected too.
 *
 * Deletions are filtered out: a file that is gone has nothing to check.
 *
 * Takes the root as an argument rather than reaching for one, so this can be driven against
 * a throwaway repository in a test. It is the one code path where collecting nothing is
 * invisible — every rule downstream would report a clean run — so it is the one that most
 * needs a test.
 *
 * @param {string} root Repo root to run git in.
 * @returns {string[]} Paths relative to `root`.
 */
export function changedSinceHead(root) {
    return [
        ...git(root, ["diff", "--name-only", "-z", "--diff-filter=d", "HEAD"]),
        ...git(root, ["ls-files", "--others", "--exclude-standard", "-z"]),
    ];
}

/**
 * Always run against the repo root, and always NUL-separated.
 *
 * `-C` matters because `git ls-files` is scoped to the working directory and prints paths
 * relative to it, while `git diff` prints them relative to the repo root — run from a
 * subdirectory the two disagree and most of the diff quietly disappears. `-z` matters
 * because git otherwise C-quotes any path with a non-ASCII character, and the quoted
 * spelling names no file on disk.
 */
function git(root, args) {
    return execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).split("\0");
}
