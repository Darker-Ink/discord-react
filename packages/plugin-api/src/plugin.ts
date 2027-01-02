import type * as core from '@discord/core';
import type { data, defineSettings, number, select, slider, text, toggle } from '@discord/settings';
import type * as mana from 'discord-mana';
import type * as React from 'react';
import type { PluginHelpers } from './helpers';

export interface PluginManifest {
  /** Letters, digits, dots, dashes and underscores. Don't change it between versions, saved settings use it. */
  id: string;

  name: string;
  version: string;
  description?: string;
  authors: string[];
}

/** Something that can be patched. */
export interface PatchName {
  path: string;
  name: string;
}

/**
 * Everything added through this is removed when the plugin stops. `client`, `core` and `mana` are part of the app, so they
 * aren't there yet while `patches` runs.
 */
export interface PluginContext extends PluginHelpers {
  /** The real client, not a restricted one. */
  client: core.Client;

  /** Everything from `@discord/core`, like constants and helpers. */
  core: typeof core;

  /** The app's React. Components only work with this one. */
  React: typeof React;

  /** Everything from `discord-mana`: components, icons, modals and tokens. */
  mana: typeof mana;

  /**
   * Replaces a function, component, hook or constant of the app, for everything that uses it. `path` is the file or a
   * folder that it's in, like `@/features/messages`. `create` gets what's there now and returns what should be there. It
   * can run again when another plugin stops.
   *
   * Throws when there's no such name. Returns a function that undoes it.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Only who patches it knows its type.
  patch: <Original = any>(path: string, name: string, create: (original: Original) => Original) => () => void;

  /** The same for a property of an object, like an action of a store or something of the browser. */
  patchMethod: <Target extends object, Key extends keyof Target>(
    target: Target,
    key: Key,
    create: (original: Target[Key]) => Target[Key],
  ) => () => void;

  /**
   * What the app has under that name now, like a component or a function to use. Throws when there's no such name, or
   * when the app hasn't loaded its file yet.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Only who uses it knows its type.
  get: <Value = any>(path: string, name: string) => Value;

  /** What can be patched and has all these words in its path or name. Handy in the console. */
  findNames: (text: string) => PatchName[];

  /** What a component or function of the app is called. Null for what isn't at the top level of a file. */
  findNameOf: (value: unknown) => PatchName | null;

  /**
   * The app's own text by its name, like `translate('MESSAGE_EDITED')`, in the language of the user. Empty when the app
   * doesn't have it.
   */
  translate: (name: string, values?: Record<string, unknown>) => string;

  /** They're on the page of the plugin in the settings. `id` only has to be unique in the plugin. */
  defineSettings: typeof defineSettings;

  toggle: typeof toggle;
  select: typeof select;
  slider: typeof slider;
  text: typeof text;
  number: typeof number;

  /** For values that don't have a control. */
  data: typeof data;

  /** Returns a function that removes the styles. */
  addStyles: (css: string) => () => void;

  /** For cleanup, like what `client.subscribe` returns. */
  onStop: (cleanup: () => void) => void;
}

export interface Plugin {
  manifest: PluginManifest;

  /** Runs before the app's own code, so nothing has used yet what it patches. The app waits until it returns. */
  patches?: (context: PluginContext) => void;

  /** Runs when the app is ready, before it shows anything. */
  start?: (context: PluginContext) => void | Promise<void>;

  stop?: () => void;
}
