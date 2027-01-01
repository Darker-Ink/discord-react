import type * as core from '@discord/core';
import type { data, defineSettings, select, slider, toggle } from '@discord/settings';
import type * as mana from 'discord-mana';
import type * as React from 'react';

export interface PluginManifest {
  /** Letters, digits, dots, dashes and underscores. Don't change it between versions, saved settings use it. */
  id: string;

  name: string;
  version: string;
  description?: string;
  authors: string[];
}

/** Everything added through this is removed when the plugin stops. */
export interface PluginContext {
  /** The real client, not a restricted one. */
  client: core.Client;

  /** Everything from `@discord/core`, like constants and helpers. */
  core: typeof core;

  /** The app's React. Components only work with this one. */
  React: typeof React;

  /** Everything from `discord-mana`: components, icons, modals and tokens. */
  mana: typeof mana;

  /** They're on the page of the plugin in the settings. `id` only has to be unique in the plugin. */
  defineSettings: typeof defineSettings;

  toggle: typeof toggle;
  select: typeof select;
  slider: typeof slider;

  /** For values that don't have a control. */
  data: typeof data;

  /** Returns a function that removes the styles. */
  addStyles: (css: string) => () => void;

  /** For cleanup, like what `client.subscribe` returns. */
  onStop: (cleanup: () => void) => void;
}

export interface Plugin {
  manifest: PluginManifest;
  start: (context: PluginContext) => void | Promise<void>;
  stop?: () => void;
}

/** Use this as the plugin's default export. */
export const definePlugin = (plugin: Plugin) => plugin;
