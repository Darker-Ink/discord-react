import type { Client } from '@discord-react/core';
import type { defineSettings } from '@discord-react/settings';

export interface PluginManifest {
  /** Don't change it between versions, saved settings use it. */
  id: string;

  name: string;
  version: string;
  description?: string;
  authors: string[];
}

/** Everything added through this is removed when the plugin stops. */
export interface PluginContext {
  /** The real client, not a restricted one. */
  client: Client;

  defineSettings: typeof defineSettings;

  /** Returns a function that removes the styles. */
  addStyles: (css: string) => () => void;

  /** For cleanup, like what `client.subscribe` returns. */
  onStop: (cleanup: () => void) => void;
}

export interface Plugin {
  manifest: PluginManifest;
  start: (context: PluginContext) => void;
  stop?: () => void;
}

/** Use this as the plugin's default export. */
export const definePlugin = (plugin: Plugin) => plugin;
