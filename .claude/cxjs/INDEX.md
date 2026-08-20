# CxJS rules — start here

This folder holds the rules for writing CxJS in this repo. **This page is the way in.**
Find the file you are about to touch in the first table, read what it points at, then work.

Look yourself up by **the file you are about to open**, not by the topic you think you are
working on. That is deliberate. Topics get mis-named: the `mod="default"` bug got shipped
because the agent did not think "I am passing a prop that already has that value", it
thought "I am writing down which Figma variant this is" — and so never went looking for the
rule about passing defaults. A file path cannot be mis-identified that way.

## 1. About to write or edit this file → read this first

| About to write / edit …               | Read first                                        |
| ------------------------------------- | ------------------------------------------------- |
| `src/components/*/model.ts`           | `bindings.md` + `structure.md` ⏳                   |
| `src/components/*/index.tsx`          | `jsx.md` ⏳                                         |
| `src/app/pages/**/index.tsx`          | `jsx.md` + `structure.md` ⏳                        |
| `src/app/pages/**/controller.ts`      | `controllers.md` + `bindings.md` ⏳                 |
| `src/app/pages/**/model.ts`           | `bindings.md` + `structure.md` ⏳                   |
| `src/app/routes.tsx`, `src/app/index.tsx` | `api.md` ⏳                                     |
| `src/showcase/entries/*.tsx`          | `jsx.md` ⏳                                         |
| a new folder or a new file, anywhere  | `structure.md` ⏳ — where it goes, what it is named |
| any `.ts` / `.tsx` at all             | `typescript.md` ⏳ — plain TypeScript style          |
| any `*.scss`                          | [`../css-conventions.md`](../css-conventions.md)  |
| anything, before saying "done"        | `CHECKLIST.md` ⏳                                   |

⏳ **means the file does not exist yet.** Every rule still lives in one place —
[`conventions.md`](conventions.md), the whole 2,036-line original. The split into the seven
topic files above is issue #60, arriving over slices 2–7; this slice only created the folder
and this router. **Until a file appears, read the sections named in the table below.**

| Not written yet   | Read these sections of `conventions.md` instead                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bindings.md`     | "Accessor Proxy: Single Source of Truth in `model.ts`" through "Accessor Chains vs String Paths"; "Prefer Typed Prop Forms" through "Forbidden: `window.store`"; "Presentation Components Must Not Import Parent Model" |
| `jsx.md`          | "Conditional Rendering" through "Creating Reusable Components with Props"; all of "JSX & Component Patterns"                                                        |
| `structure.md`    | "Component Folder Structure" and "Page Folder Structure"                                                                                                           |
| `controllers.md`  | "Controller Method References in Event Handlers" through "Guard After `await show...Window()`"; all of "Controller Conventions"                                     |
| `api.md`          | "Import Map" through "Routing"; "`LookupField`: `onQuery` vs `onQueryPage`"; "Typed Widget Configs"                                                                 |
| `typescript.md`   | "TypeScript Conventions", "Code Quality", "Non-Patterns"                                                                                                           |
| `CHECKLIST.md`    | nothing yet — until it exists, the post-edit step in [`../../CLAUDE.md`](../../CLAUDE.md) is what you run                                                           |

## 2. By question

| Question                                          | Where the answer is                                                          |
| ------------------------------------------------- | ---------------------------------------------------------------------------- |
| Which package do I import X from?                 | `api.md` ⏳ — "Import Map", and the 18 names that come from **both** packages   |
| How do I hide something?                          | `jsx.md` ⏳ — the `visible` prop; never `{cond && <X/>}`, which does not react  |
| How do I read or write store state?               | `bindings.md` ⏳ — the `$m` accessor, `expr`/`tpl` helpers, `DataProxy`, `Restate` |
| How do I call a controller method from a handler?  | `controllers.md` ⏳ — prefer `instance.getControllerByType(Ctrl).method()`      |
| Where does this new file go, and what is it named? | `structure.md` ⏳                                                              |
| Which Figma node becomes which widget?             | [`../figma-to-cxjs-mapping.md`](../figma-to-cxjs-mapping.md)                  |
| Which colour / spacing / shadow do I use?          | [`../css-conventions.md`](../css-conventions.md)                              |
| What has already gone wrong in a real page?        | [`../components-in-context.md`](../components-in-context.md)                  |

## 3. Files in this folder

| File                                 | What it is                                                            |
| ------------------------------------ | --------------------------------------------------------------------- |
| `INDEX.md`                           | this router                                                           |
| [`conventions.md`](conventions.md)   | every CxJS rule, one file, unsplit — the source the topic files come out of |
