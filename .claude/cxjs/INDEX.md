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
| `src/components/*/model.ts`           | [`bindings.md`](bindings.md) + [`structure.md`](structure.md) |
| `src/components/*/index.tsx`          | [`jsx.md`](jsx.md)                                |
| `src/app/pages/**/index.tsx`          | [`jsx.md`](jsx.md) + [`structure.md`](structure.md) |
| `src/app/pages/**/controller.ts`      | [`controllers.md`](controllers.md) + [`bindings.md`](bindings.md) |
| `src/app/pages/**/model.ts`           | [`bindings.md`](bindings.md) + [`structure.md`](structure.md) |
| `src/app/routes.tsx`, `src/app/index.tsx` | [`api.md`](api.md)                            |
| `src/showcase/entries/*.tsx`          | [`jsx.md`](jsx.md)                                |
| a new folder or a new file, anywhere  | [`structure.md`](structure.md) — where it goes, what it is named |
| any `.ts` / `.tsx` at all             | [`typescript.md`](typescript.md) — plain TypeScript style |
| any `*.scss`                          | [`../css-conventions.md`](../css-conventions.md)  |
| anything, before saying "done"        | [`CHECKLIST.md`](CHECKLIST.md) — run `npm run check`, answer the seventeen lines left in it, then report what was checked and what was found |

## 2. By question

| Question                                          | Where the answer is                                                          |
| ------------------------------------------------- | ---------------------------------------------------------------------------- |
| Which package do I import X from?                 | [`api.md`](api.md) — "Import Map", and the 18 names that come from **both** packages |
| How do I hide something?                          | [`jsx.md`](jsx.md) — the `visible` prop; never `{cond && <X/>}`, which does not react |
| How do I read or write store state?               | [`bindings.md`](bindings.md) — the `$m` accessor, `expr`/`tpl` helpers, `Restate`, `DataProxy` |
| How do I call a controller method from a handler?  | [`controllers.md`](controllers.md) — prefer `instance.getControllerByType(Ctrl).method()` |
| Where does this new file go, and what is it named? | [`structure.md`](structure.md)                                                |
| Which Figma node becomes which widget?             | [`../figma-to-cxjs-mapping.md`](../figma-to-cxjs-mapping.md) — the rules: the workflow, the mapping kinds, variants → mods, the subset audit |
| What was already decided about *this* component?   | [`../figma-component-findings.md`](../figma-component-findings.md) — one entry per component already mapped, from its real Figma node |
| Which colour / spacing / shadow do I use?          | [`../css-conventions.md`](../css-conventions.md)                              |
| What has already gone wrong in a real page?        | [`../components-in-context.md`](../components-in-context.md)                  |
| Am I done?                                        | [`CHECKLIST.md`](CHECKLIST.md) — `npm run check`, then the seventeen lines it cannot answer           |

## 3. Files in this folder

| File                                 | What it is                                                            |
| ------------------------------------ | --------------------------------------------------------------------- |
| `INDEX.md`                           | this router                                                           |
| [`CHECKLIST.md`](CHECKLIST.md)       | the seventeen questions no machine can answer — one yes/no per line, each with one action; the rest run as `npm run check` |
| [`api.md`](api.md)                   | the CxJS API surface — which package exports what, the app shell, routing, widget config shapes |
| [`bindings.md`](bindings.md)         | store access, accessors, data flow — `$m`, accessor chains, `onInit` seeding, `Restate`/`DataProxy` |
| [`controllers.md`](controllers.md)   | controllers and event handlers — reaching a controller method, `show`-window naming, async `onInit`, no `private` |
| [`jsx.md`](jsx.md)                   | writing markup — what raw elements and components accept, showing/hiding, wrappers, props to leave off |
| [`structure.md`](structure.md)       | where a file goes and what it is called — component folders, page folders, dynamic address segments |
| [`typescript.md`](typescript.md)     | plain TypeScript — `const`/`let`, naming, imports, when to comment (rarely), the banned patterns |

That is the whole set. There is no longer a `conventions.md` here: the one long file these
seven were carved out of is gone, and every rule it held lives in the file above that
matches the file you are about to write.
