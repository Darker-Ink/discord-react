import type { Client } from '@discord-react/core';
import type { defineSettings } from '@discord-react/settings';

export interface PluginManifest {
  /** Unique, and the same in every version: saved data is kept under it. */
  id: string;

  name: string;
  version: string;
  description?: string;
  authors: string[];
}

/** What a running plugin gets. Settings, styles and `onStop` cleanups are undone when the plugin stops. */
export interface PluginContext {
  /** The app's own client, with nothing held back. */
  client: Client;

  defineSettings: typeof defineSettings;

  /** Adds a stylesheet to the app. Returns a function that removes it. */
  addStyles: (css: string) => () => void;

  /** Runs when the plugin stops. Pass it what `client.subscribe` and `client.intercept` return. */
  onStop: (cleanup: () => void) => void;
}

export interface Plugin {
  manifest: PluginManifest;
  start: (context: PluginContext) => void;
  stop?: () => void;
}

/** Gives a plugin its types. Export the result as the default export. */
export const definePlugin = (plugin: Plugin) => plugin;
