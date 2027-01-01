import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { data } from '@settings/definitions';

/** What a plugin says about itself. */
export interface PluginInfo {
  id: string;
  name: string;
  version: string;
  description?: string;
  authors: string[];
}

export interface SavedPlugin {
  isOn: boolean;

  /** From the last time it was loaded, so that it can be shown without running it. */
  info: PluginInfo;
}

/** By the name of their file. Only the ones that the user agreed to run are in here. */
export type SavedPlugins = Record<string, SavedPlugin>;

export const plugins = defineSettings({
  id: 'plugins',
  title: t.CLIENT_SETTINGS_PLUGINS,
  hasOwnPage: true,
  settings: {
    saved: data<SavedPlugins>({
      default: {},
      isValid: (value): value is SavedPlugins => typeof value === 'object' && value !== null,
    }),
  },
});
