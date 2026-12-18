/// <reference types="unlayer-types/embed" />
// ng-packagr drops this reference from the built declarations, so
// scripts/add-types-reference.mjs adds it back after `ng build email-editor`.

import Embed from 'packages/editor/src/embed/index';
import { Editor as EditorClass } from 'packages/editor/src/embed/Editor';
import {
  JSONTemplate as JSONTemplateType,
  ToolsConfig as ToolsConfigInterface,
} from 'packages/editor/src/state/types/types';

export type Unlayer = typeof Embed;
export type UnlayerOptions = Parameters<Unlayer['createEditor']>[0];
export type Editor = InstanceType<typeof EditorClass>;
export type ToolsConfig = ToolsConfigInterface;
export type JSONTemplate = JSONTemplateType;
