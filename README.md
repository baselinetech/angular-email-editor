# Angular Email Editor

The excellent drag-n-drop email editor by [Unlayer](https://unlayer.com/embed) as a [Angular](https://angular.io/) _wrapper component_. This is the most powerful and developer friendly visual email builder for your app.

> **Note:** This package is maintained by [Baseline](https://github.com/baselinetech/angular-email-editor). It is a fork of the [official Unlayer Angular Email Editor](https://github.com/unlayer/angular-email-editor), based on [bijanmmarkes' `ng-email-editor`](https://github.com/bijanmmarkes/angular-email-editor), which added support for Angular 15–21.

|                                                           Video Overview                                                            |
| :---------------------------------------------------------------------------------------------------------------------------------: |
| [![Angular Email Editor](https://unroll-assets.s3.amazonaws.com/unlayervideotour.png)](https://www.youtube.com/watch?v=MIWhX-NF3j8) |
|                                        _Watch video overview: https://youtu.be/MIWhX-NF3j8_                                         |

## Live Demo

Unlayer hosts a live demo of the upstream component: https://angular-email-editor-demo.netlify.app/

The demo app for this package is in the [src](https://github.com/baselinetech/angular-email-editor/tree/master/src) folder of this repository. Run it with `npm run build-lib && npm start`.

## Installation

The easiest way to use Angular Email Editor is to install it from Npm or Yarn and include it in your own Angular build process.

```
npm install @baselinetech/angular-email-editor --save
```

### Version Compatibility

Install the version that matches your Angular version:

| Angular Version | Package Version | Install Command |
| --------------- | --------------- | --------------- |
| 21.x.x          | 21.0.0          | `npm install @baselinetech/angular-email-editor@21.0.0` |
| 17.x.x          | 17.0.0          | `npm install @baselinetech/angular-email-editor@17.0.0` |
| 15.x.x          | 3.0.0           | `npm install @baselinetech/angular-email-editor@3.0.0` |

Versions 17.0.0 and 3.0.0 were built from an earlier fork and differ slightly; see the [changelog](#changelog). For other Angular versions, see [`ng-email-editor`](https://github.com/bijanmmarkes/angular-email-editor).

## Usage

`EmailEditorComponent` is a standalone component. Import it into the component that shows the editor:

**app.component.ts**

```ts
import { Component, ViewChild } from '@angular/core';
import { EmailEditorComponent, UnlayerOptions } from '@baselinetech/angular-email-editor';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [EmailEditorComponent],
})
export class AppComponent {
  options: UnlayerOptions = {
    version: 'latest',
    appearance: {
      theme: 'modern_dark',
    },
  };

  @ViewChild(EmailEditorComponent)
  private emailEditor!: EmailEditorComponent;

  private get unlayer() {
    return this.emailEditor.editor;
  }

  // called when the editor is created
  editorLoaded() {
    console.log('editorLoaded');
    // load the design json here
    // you can get the design json by calling unlayer.exportHtml (see below)
    // this.unlayer.loadDesign({ /* json object here */ });
  }

  // called when the editor has finished loading
  editorReady() {
    console.log('editorReady');
  }

  exportHtml() {
    this.unlayer.exportHtml((result) => {
      // result object format: { html: string, design: object, amp: object, chunks: object }
      console.log('exportHtml', result);
    });
  }
}
```

**app.component.html**

```html
<div class="container">
  <button (click)="exportHtml()">Export</button>
  <email-editor
    [options]="options"
    (loaded)="editorLoaded()"
    (ready)="editorReady()"
  ></email-editor>
</div>
```

Apps that use NgModules can import `EmailEditorModule` instead, which exports the same component.

**Types**

The package exports `UnlayerOptions`, `Editor`, `JSONTemplate`, `ToolsConfig` and `Unlayer`. They come from the `unlayer-types` package, so install it alongside this one:

```
npm install unlayer-types --save-dev
```

`unlayer-types` has type errors of its own, so set `skipLibCheck: true` in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "skipLibCheck": true
  }
}
```

See the [example source](https://github.com/baselinetech/angular-email-editor/tree/master/src) for a reference implementation.

### Methods

All unlayer methods are available in `this.unlayer`. Here are the most used ones:

| method         | params              | description                                             |
| -------------- | ------------------- | ------------------------------------------------------- |
| **loadDesign** | `Object data`       | Takes the design JSON and loads it in the editor        |
| **saveDesign** | `Function callback` | Returns the design JSON in a callback function          |
| **exportHtml** | `Function callback` | Returns the design HTML and JSON in a callback function |

See the [Unlayer Docs](https://docs.unlayer.com/) for all available methods, or log the object in the console to explore it.


### Properties

- `id` `String` HTML div id of the container where the editor will be embedded (optional; generated when not set)
- `editorId` `String` used as the container id when `id` is not set (optional)
- `minHeight` `String` minimum height to initialize the editor with (default 500px)
- `options` `UnlayerOptions` options passed to the Unlayer editor instance (default {})
- `tools` `ToolsConfig` configuration for the built-in and custom tools (optional)
- `appearance` `Object` configuration for appearance and theme (optional)
- `projectId` `Integer` Unlayer project ID (optional)
- `locale` `String` editor language, such as `en-US` (optional)
- `scriptUrl` `String` URL of Unlayer's embed script (default `https://editor.unlayer.com/embed.js?2`)
- `loaded` `Function` called when the editor instance is created
- `ready` `Function` called when the editor has finished loading

See the [Unlayer Docs](https://docs.unlayer.com/) for all available options.

## Custom Tools

Custom tools can help you add your own content blocks to the editor. Every application is different and needs different tools to reach it's full potential. [Learn More](https://docs.unlayer.com/docs/custom-tools)

[![Custom Tools](https://unroll-assets.s3.amazonaws.com/custom_tools.png)](https://docs.unlayer.com/docs/custom-tools)

## Localization

You can submit new language translations by creating a PR on this GitHub repo: https://github.com/unlayer/translations. Translations managed by [PhraseApp](https://phraseapp.com)

### License

Copyright (c) 2025 Unlayer. [MIT](LICENSE) Licensed.

## Changelog

### Version 21.0.0
- Rebased onto [`ng-email-editor`](https://github.com/bijanmmarkes/angular-email-editor) 21.0.0, adding Angular 21 support
- Added the `scriptUrl` input
- Added typings for `options`, `tools` and `editor` through the new `unlayer-types` peer dependency (`^1.365.0`), and exported them as `UnlayerOptions`, `ToolsConfig`, `Editor`, `JSONTemplate` and `Unlayer`
- Made `EmailEditorComponent` standalone; `EmailEditorModule` still exports it
- Removed the empty `EmailEditorService`
- The `editorId` input now takes effect
- Removed the `updated` output that 17.0.0 had. Use `editor.addEventListener('design:updated', callback)` instead
- Updated to TypeScript 5.9 and the ES2022 target

### Version 17.0.0
- Angular 17 support, built from an earlier fork

### Version 3.0.0
- Angular 15 support, built from an earlier fork

### Earlier history
The code in 21.0.0 was previously released for Angular 15–21 as `ng-email-editor` 15.2.0–21.0.0. See [that project](https://github.com/bijanmmarkes/angular-email-editor) for its changelog.
