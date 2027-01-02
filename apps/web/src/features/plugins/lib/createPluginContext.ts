import { getMessage, intl } from '@discord/i18n';
import type { PluginContext } from '@discord/plugin-api';
import { data, defineSettings, number, select, slider, text, toggle, type SettingsGroup } from '@discord/settings';
import * as React from 'react';
import { createHelpers } from '@/features/plugins/helpers/createHelpers';
import { blamePlugin, findNameOf, findNames, getValue, patch, patchMethod } from '@/features/plugins/patching';
import { getPart, onAppReady } from './getPart';
import { getSettingsStart } from './settingsStart';

interface ContextOptions {
  file: string;
  pluginId: string;

  /** Runs when the plugin stops. */
  onStop: (cleanup: () => void) => void;

  onSettings: (group: SettingsGroup) => void;
}

/** What a plugin gets. */
export const createPluginContext = ({ file, pluginId, onStop, onSettings }: ContextOptions): PluginContext => {
  /** Undoes it when the plugin stops, or before. */
  const untilStop = (undo: () => void) => {
    onStop(undo);

    return undo;
  };

  const patchers: Pick<PluginContext, 'patch' | 'patchMethod' | 'get'> = {
    patch: (path, name, create) => untilStop(patch(path, name, { plugin: file, create: create as never })),

    patchMethod: (target, key, create) => {
      return untilStop(patchMethod(target, key, { plugin: file, create: create as never }));
    },

    get: getValue,
  };

  const helpers = createHelpers({ ...patchers, getPart, onAppReady, onFailure: (error) => blamePlugin(file, error) });

  return {
    ...patchers,
    ...helpers,

    get client() {
      return getPart('client');
    },

    get core() {
      return getPart('core');
    },

    get mana() {
      return getPart('mana');
    },

    React,
    findNames,
    findNameOf,

    translate: (name, values = {}) => {
      const message = getMessage(name);

      return message ? intl.formatToPlainString(message, values as never) : '';
    },

    defineSettings: (declaration) => {
      const group = defineSettings({
        ...declaration,
        id: `${getSettingsStart(pluginId)}${declaration.id}`,
        hasOwnPage: true,
      });

      onSettings(group);
      onStop(group.unregister);

      return group;
    },

    toggle,
    select,
    slider,
    text,
    number,
    data,

    addStyles: (css) => {
      const style = document.createElement('style');

      style.dataset.plugin = pluginId;
      style.textContent = css;
      document.head.append(style);

      return untilStop(() => style.remove());
    },

    onStop,
  };
};
