import * as core from '@discord/core';
import type { PluginContext } from '@discord/plugin-api';
import { data, defineSettings, select, slider, toggle, type SettingsGroup } from '@discord/settings';
import * as mana from 'discord-mana';
import * as React from 'react';
import { client } from '@/shared/lib/client';
import { getSettingsStart } from './settingsStart';

interface ContextOptions {
  pluginId: string;

  /** Runs when the plugin stops. */
  onStop: (cleanup: () => void) => void;

  onSettings: (group: SettingsGroup) => void;
}

/** What a plugin gets. Loaded late, because all of discord-mana comes with it. */
export const createPluginContext = ({ pluginId, onStop, onSettings }: ContextOptions): PluginContext => ({
  client,
  core,
  React,
  mana,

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

    const remove = () => style.remove();

    onStop(remove);

    return remove;
  },

  onStop,
});
