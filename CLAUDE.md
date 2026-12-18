# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Angular wrapper component for [Unlayer](https://unlayer.com/embed)'s hosted drag-and-drop email editor, published to public npm by Baseline as `@baselinetech/angular-email-editor`. It is an Angular CLI workspace (Angular 21) with two projects:

- `email-editor`, the library in [projects/email-editor/](projects/email-editor/). This is the only thing that ships.
- `angular-email-editor`, a demo app in [src/](src/).

## Where this tree comes from

The library code is `https://github.com/bijanmmarkes/angular-email-editor` at its `v21.0.0` tag. That repo is a fork of `unlayer/angular-email-editor` kept up to date for Angular 15–21 and published to npm as `ng-email-editor`. It was brought in as one squashed commit, so its history is not in this repo.

Baseline's changes on top of it:

- the package name and repository URL, in both `package.json` files and the lockfile, and the README's install lines, version table, fork notice, links and changelog;
- in the library: the component made standalone, `EmailEditorService` removed, the `unlayer-types` types exported and switched to that package's current module names, and a post-build step that keeps them resolvable for consumers (see Library architecture);
- the demo app reduced to a single standalone component with no router or environment files;
- workspace fixes: `buildTarget` in `angular.json`, `.nvmrc`, and four unused Angular packages removed;
- CI on pull requests, and tests plus a tag/version check before publishing;
- removal of tooling that did not work or was not referenced: the `lint` and `e2e` scripts, the tslint and Protractor files, `prettier.config.js`, and `angular-test-projects/` (Unlayer's generated consumer apps for Angular 7–18).

To see the whole delta, fetch that repo's `v21.0.0` tag and diff it against `HEAD`.

The history below the squashed commit is Baseline's earlier line, `@baselinetech/angular-email-editor` 17.0.0 (forked from `z-trippete`); the squashed commit replaced all of its files. Two of its behaviours are absent here: the `updated` output (Unlayer's `design:updated` event) and the 300 ms polling that waited for the container div before creating the editor.

State as of 2026-12-18; delete this paragraph once the work lands on `master`. Branch `sync/bijan-v21` on `origin` holds this work as one commit on top of `origin/master`, which is still the earlier line. In the clone where this was done, the bijanmmarkes repo is the remote `bijan`, configured not to fetch tags.

## Commands

Use the Node version in `.nvmrc` (`v20.19.6`). The locked Angular CLI (21.0.4) requires `^20.19`, `^22.12` or `>=24`. Install with `npm ci`.

Every command below was run on Node 20.19.6 on 2026-12-18. Update this table when something changes.

| Command | Status | Notes |
| --- | --- | --- |
| `npm run build-lib` | works | Builds the library to `dist/email-editor` and runs [scripts/add-types-reference.mjs](scripts/add-types-reference.mjs). Run it first: the demo app and its specs resolve `email-editor` from there. |
| `npm run build` | works | Builds the demo app to `dist/angular-email-editor`. |
| `npm start` | works | Serves the demo on port 4200. The editor loads the sample design. |
| `npm test` | works | Runs both projects: 11 library specs and 2 demo specs. |
| `npm run package` | works | `build-lib`, copies `README.md` into `dist/email-editor`, then `npm pack` there. |
| `npm run release` | publishes | Runs `package` then `npm publish` to public npm. Never run it unless explicitly asked. |

There is no lint, format or e2e setup. [.github/workflows/ci.yml](.github/workflows/ci.yml) runs `npm ci`, `build-lib`, the demo build and the tests on every pull request and on pushes to `master`.

Tests default to watch mode in a real Chrome window, which hangs a non-interactive session. Pass the headless flags:

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npx ng test email-editor --watch=false --browsers=ChromeHeadless
npx ng test email-editor --watch=false --browsers=ChromeHeadless --include='**/email-editor.component.spec.ts'
```

The second line runs one project and the third runs one spec file.

## Library architecture

All of the library is in [projects/email-editor/src/](projects/email-editor/src/), and its public surface is [public_api.ts](projects/email-editor/src/public_api.ts).

The editor is not bundled. [loadScript.ts](projects/email-editor/src/lib/loadScript.ts) injects `https://editor.unlayer.com/embed.js?2`, or the component's `scriptUrl` input, into `<head>` and queues callbacks until the script loads. The "loaded" flag is module-level and is not tracked per URL. The script defines a global `unlayer`, declared at the top of the component file with the `Unlayer` type. Nothing renders without network access to that URL, and the specs stub `window.unlayer`.

[email-editor.component.ts](projects/email-editor/src/lib/email-editor.component.ts) defines `<email-editor>`. Its startup sequence is:

1. `ngOnInit` resolves the container id: the `id` input, else the `editorId` input, else `editor-1`, `editor-2`, ….
2. `ngAfterViewInit` calls `loadScript`.
3. Once the script is loaded, it calls `unlayer.createEditor({ ...options, id, displayMode: 'email', source: { name, version } })` and stores the result in the public `editor` field.
4. It emits `loaded` immediately and `ready` on Unlayer's `editor:ready` event.

Consumers mostly call Unlayer directly through `component.editor` (`loadDesign`, `saveDesign`, `exportHtml`). The component's own methods of the same names only forward to it.

Things that are easy to get wrong:

- **The component is standalone.** `EmailEditorModule` imports and re-exports it so apps that use NgModules keep working. Keep both public.
- **`displayMode` is always `'email'`.** It is spread after `options`, so a caller's value is overwritten. A spec asserts this.
- **`options` is mutated.** The top-level inputs `projectId`, `tools`, `appearance` and `locale` override the same keys in `options`, and they are written into the caller's object.
- **Types come from `unlayer-types`, and only through ambient modules.** That package ships a single `embed.d.ts` that declares modules such as `packages/editor/src/embed/index`. [types.ts](projects/email-editor/src/types.ts) loads it with `/// <reference types="unlayer-types/embed" />` and derives `Unlayer`, `UnlayerOptions`, `Editor`, `ToolsConfig` and `JSONTemplate`, which the public API exports.
- **The built declarations need a post-build fix.** ng-packagr drops that reference, which leaves the published `.d.ts` importing modules a consumer cannot resolve, so every editor type silently becomes `any` (with `skipLibCheck`) or fails to compile (without it). [scripts/add-types-reference.mjs](scripts/add-types-reference.mjs), run by `build-lib`, adds it back. Building with `ng build email-editor` alone skips it. Consumers still need `skipLibCheck: true`, because `unlayer-types` itself has dozens of type errors.
- **`unlayer-types` 1.365.0 renamed every module.** Earlier versions use names such as `embed/index`; 1.365.0 and later prefix them with `packages/editor/src/`. That is why the peer range is `^1.365.0`. The library was checked against 1.365.0 and 1.557.0; if a later release renames modules again, the build fails in `types.ts`.
- **`source.json` is generated but tracked in git.** It is a copy of the library's `package.json`, imported so the component can report its name and version to Unlayer. `npm run build-lib` rewrites it before building; `ng build email-editor` on its own does not. Edit `projects/email-editor/package.json`, then run `build-lib` and commit both files together.

## Versioning and publishing

- The published name, version and peer dependencies come from [projects/email-editor/package.json](projects/email-editor/package.json): `@baselinetech/angular-email-editor` 21.0.0, with peers `@angular/common` and `@angular/core` `^21.0.0` and `unlayer-types` `^1.365.0`. The root `package.json` is the private workspace (`0.0.0`) and is not shipped.
- npm has two versions of this package, both from the earlier line: `3.0.0` (Angular 15) and `17.0.0` (Angular 17). `21.0.0` has not been published.
- The major version follows the Angular major. Each release needs a row in the README's compatibility table and a changelog entry. The root `README.md` ships inside the package.
- [.github/workflows/publish.yml](.github/workflows/publish.yml) runs `npm publish` whenever a `v*` tag is pushed, after building, testing and checking that the tag equals `v` plus the library version. It appears to rely on npm trusted publishing: it requests `id-token: write` and uses no token secret. Whether trusted publishing is configured on npm for this package and the baselinetech repo has not been checked; without it the workflow will fail to authenticate. The earlier line had no publish workflow.
- Pushing a `v*` tag is a release. Do not create or push one unless explicitly asked.

## Demo app

- It is one standalone page: [main.ts](src/main.ts) bootstraps `AppComponent`, which renders `ExampleComponent`. There is no router and there are no environment files. Keep `provideZoneChangeDetection()` in `main.ts`; the Angular 21 migration added it to keep zone-based change detection.
- It imports the library as `email-editor`, which `paths` in [tsconfig.json](tsconfig.json) maps to `dist/email-editor`. Rebuild the library to see library changes in the demo.
- `ExampleComponent` imports the standalone `EmailEditorComponent`, as the README recommends, and loads `sample.json` into the editor on `loaded`.

## Conventions

- TypeScript is not in strict mode and implicit `any` is used in places. `useDefineForClassFields` is `false`.
- `.editorconfig` sets 2-space indentation. There is no formatter, and quote and semicolon style varies between files, so match the file being edited.
- `LICENSE` and the README's licence line carry Unlayer's MIT copyright notice. Leave them as they are.
