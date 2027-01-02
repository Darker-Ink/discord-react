import type { PluginContext } from '@discord/plugin-api';
import { data, defineSettings, select, slider, toggle, type SettingsGroup } from '@discord/settings';
import * as React from 'react';
import { findNameOf, findNames, patch, patchMethod } from '@/features/plugins/patching';
import type { appParts } from './appParts';
import { getSettingsStart } from './settingsStart';

interface ContextOptions {
  file: string;
  pluginId: string;

  /** Runs when the plugin stops. */
  onStop: (cleanup: () => void) => void;

  onSettings: (group: SettingsGroup) => void;
}

type AppParts = typeof appParts;

let loadedParts: AppParts | null = null;

export const loadAppParts = async () => {
  ({ appParts: loadedParts } = await import('./appParts'));
};

const getPart = <Name extends keyof AppParts>(name: Name): AppParts[Name] => {
  if (!loadedParts) {
    throw new Error(`\`${name}\` isn't there yet in \`patches\`. Use it in \`start\`, or in what replaces something.`);
  }

  return loadedParts[name];
};

/** What a plugin gets. */
export const createPluginContext = ({ file, pluginId, onStop, onSettings }: ContextOptions): PluginContext => {
  /** Undoes it when the plugin stops, or before. */
  const untilStop = (undo: () => void) => {
    onStop(undo);

    return undo;
  };

  return {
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

    patch: (path, name, create) => untilStop(patch(path, name, { plugin: file, create: create as never })),

    patchMethod: (target, key, create) =>
      untilStop(patchMethod(target, key, { plugin: file, create: create as never })),

    findNames,
    findNameOf,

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
