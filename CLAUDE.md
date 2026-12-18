# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Angular wrapper component for [Unlayer](https://unlayer.com/embed)'s hosted drag-and-drop email editor, published to public npm by Baseline as `@baselinetech/angular-email-editor`. It is an Angular CLI workspace (Angular 21) with two projects:

- `email-editor`, the library in [projects/email-editor/](projects/email-editor/). This is the only thing that ships.
- `angular-email-editor`, a demo app in [src/](src/).

## Where this tree comes from

The library code is `https://github.com/bijanmmarkes/angular-email-editor` at its `v21.0.0` tag. That repo is a fork of `unlayer/angular-email-editor` kept up to date for Angular 15–21 and published to npm as `ng-email-editor`. It was brought in as one squashed commit, so its history is not in this repo.

Baseline's changes on top of it are limited to identity, ownership and build/run/setup. The library source in `projects/email-editor/src` is unchanged apart from the generated `source.json`. The changes are:

- the package name and repository URL, in both `package.json` files and the lockfile;
- the README's install lines, version table, fork notice, links and changelog;
- the demo app, converted to a fully standalone bootstrap so that it builds;
- `buildTarget` in `angular.json`, and `.nvmrc`;
- removal of the `lint` and `e2e` scripts, the `tslint.json` files and `e2e/`, none of which had a target;
- removal of `angular-test-projects/`, Unlayer's generated consumer apps for Angular 7–18, which nothing referenced and which did not install this package.

To see the whole delta, fetch that repo's `v21.0.0` tag and diff it against the squashed commit.

The history below the squashed commit is Baseline's earlier line, `@baselinetech/angular-email-editor` 17.0.0 (forked from `z-trippete`); the squashed commit replaced all of its files. Two of its behaviours are absent here: the `updated` output (Unlayer's `design:updated` event) and the 300 ms polling that waited for the container div before creating the editor.

State as of 2026-12-18; delete this paragraph once the work lands on `master`. Branch `sync/bijan-v21` on `origin` holds this work as one commit on top of `origin/master`, which is still the earlier line. In the clone where this was done, the bijanmmarkes repo is the remote `bijan`, configured not to fetch tags.

## Commands

Use the Node version in `.nvmrc` (`v20.19.6`). The locked Angular CLI (21.0.4) requires `^20.19`, `^22.12` or `>=24`. Install with `npm ci`.

Every command below was run on Node 20.19.6 on 2026-12-18. Update this table when something changes.

| Command | Status | Notes |
| --- | --- | --- |
| `npm run build-lib` | works | Builds the library to `dist/email-editor`. Run it first: the demo app and its specs resolve `email-editor` from there. |
| `npm run build` | works | Builds the demo app to `dist/angular-email-editor`. |
| `npm start` | works | Serves the demo on port 4200. The editor loads the sample design. |
| `npm test` | works | Runs both projects: 12 library specs and 3 demo specs. |
| `npm run package` | works | `build-lib`, copies `README.md` into `dist/email-editor`, then `npm pack` there. |
| `npm run release` | publishes | Runs `package` then `npm publish` to public npm. Never run it unless explicitly asked. |

There is no lint or e2e setup.

Tests default to watch mode in a real Chrome window, which hangs a non-interactive session. Pass the headless flags:

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npx ng test email-editor --watch=false --browsers=ChromeHeadless
npx ng test email-editor --watch=false --browsers=ChromeHeadless --include='**/email-editor.service.spec.ts'
```

The second line runs one project and the third runs one spec file.

## Library architecture

All of the library is in [projects/email-editor/src/](projects/email-editor/src/), and its public surface is [public_api.ts](projects/email-editor/src/public_api.ts).

The editor is not bundled. [loadScript.ts](projects/email-editor/src/lib/loadScript.ts) injects `https://editor.unlayer.com/embed.js?2`, or the component's `scriptUrl` input, into `<head>` and queues callbacks until the script loads. The "loaded" flag is module-level and is not tracked per URL. The script defines a global `unlayer`, declared as an ambient namespace at the top of the component file. Nothing renders without network access to that URL, and the specs stub `window.unlayer`.

[email-editor.component.ts](projects/email-editor/src/lib/email-editor.component.ts) defines `<email-editor>`. Its startup sequence is:

1. `ngOnInit` resolves the container id: the `id` input, else the `editorId` input, else `editor-1`, `editor-2`, ….
2. `ngAfterViewInit` calls `loadScript`.
3. Once the script is loaded, it calls `unlayer.createEditor({ ...options, id, displayMode: 'email', source: { name, version } })` and stores the result in the public `editor` field.
4. It emits `loaded` immediately and `ready` on Unlayer's `editor:ready` event.

Consumers mostly call Unlayer directly through `component.editor` (`loadDesign`, `saveDesign`, `exportHtml`). The component's own methods of the same names only forward to it.

Things that are easy to get wrong:

- **The component is `standalone: false`.** It is declared and exported by `EmailEditorModule`, and consumers import the module, including from standalone components.
- **`displayMode` is always `'email'`.** It is spread after `options`, so a caller's value is overwritten. A spec asserts this.
- **`options` is mutated.** The top-level inputs `projectId`, `tools`, `appearance` and `locale` override the same keys in `options`, and they are written into the caller's object.
- **Types come from `unlayer-types`.** [types.ts](projects/email-editor/src/types.ts) derives `Editor`, `UnlayerOptions`, `ToolsConfig` and `JSONTemplate` from that package through a triple-slash reference into `node_modules` and its ambient module names (`embed/index`, `state/types/types`). `types.ts` is not exported from the public API; consumers reach the types through the component, for example `EmailEditorComponent['options']`. This is why `unlayer-types` is a peer dependency and the README tells consumers to set `skipLibCheck: true`.
- **`source.json` is generated but tracked in git.** It is a copy of the library's `package.json`, imported so the component can report its name and version to Unlayer. `npm run build-lib` rewrites it before building; `ng build email-editor` on its own does not. Edit `projects/email-editor/package.json`, then run `build-lib` and commit both files together.
- **`EmailEditorService` is an empty placeholder** that is still exported from the public API.

## Versioning and publishing

- The published name, version and peer dependencies come from [projects/email-editor/package.json](projects/email-editor/package.json): `@baselinetech/angular-email-editor` 21.0.0, with peers `@angular/common` and `@angular/core` `^21.0.0` and `unlayer-types` `latest`. The root `package.json` is the private workspace (`0.0.0`) and is not shipped.
- npm has two versions of this package, both from the earlier line: `3.0.0` (Angular 15) and `17.0.0` (Angular 17). `21.0.0` has not been published.
- The major version follows the Angular major. Each release needs a row in the README's compatibility table and a changelog entry. The root `README.md` ships inside the package.
- [.github/workflows/publish.yml](.github/workflows/publish.yml) runs `npm publish` whenever a `v*` tag is pushed. It appears to rely on npm trusted publishing: it requests `id-token: write` and uses no token secret. Whether trusted publishing is configured on npm for this package and the baselinetech repo has not been checked; without it the workflow will fail to authenticate. The earlier line had no publish workflow.
- Pushing a `v*` tag is a release. Do not create or push one unless explicitly asked.

## Demo app

- It is fully standalone: [main.ts](src/main.ts) calls `bootstrapApplication` with the routes from [app.routes.ts](src/app/app.routes.ts). Keep `provideZoneChangeDetection()` there; the Angular 21 migration added it to keep zone-based change detection.
- It imports the library as `email-editor`, which `paths` in [tsconfig.json](tsconfig.json) maps to `dist/email-editor`. Rebuild the library to see library changes in the demo.
- It has one route, `/`, which renders `ExampleComponent`. That component loads `sample.json` into the editor on `loaded`.
- `src/_redirects` is a Netlify single-page-app fallback inherited from Unlayer.

## Conventions

- TypeScript is not in strict mode and implicit `any` is used in places. `useDefineForClassFields` is `false`.
- `prettier.config.js` (single quotes, ES5 trailing commas, parentheses around arrow parameters) and `.editorconfig` (2-space indent) exist, but the code does not follow them consistently. Prettier is not a dependency and there is no format script, so match the file being edited.
- `LICENSE` and the README's licence line carry Unlayer's MIT copyright notice. Leave them as they are.
