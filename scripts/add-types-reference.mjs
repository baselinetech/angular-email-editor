// Adds a reference to unlayer-types at the top of the library's built type
// declarations. They import ambient modules such as 'embed/index' that only
// exist once unlayer-types is loaded, and ng-packagr drops the reference that
// projects/email-editor/src/types.ts declares. Without it, the editor and
// option types collapse to `any` in consuming apps.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const reference = '/// <reference types="unlayer-types/embed" />';
const dir = 'dist/email-editor/types';
const files = readdirSync(dir).filter((file) => file.endsWith('.d.ts'));

if (files.length === 0) {
  throw new Error(`No .d.ts files in ${dir}; run ng build email-editor first.`);
}

for (const file of files) {
  const path = join(dir, file);
  const source = readFileSync(path, 'utf8');
  if (!source.startsWith(reference)) {
    writeFileSync(path, `${reference}\n${source}`);
  }
}
