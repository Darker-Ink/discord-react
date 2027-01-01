import type { GuildWidget } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

/** The widgets of servers by server id, once they were asked for. */
const widgetStore = createStore<Record<string, GuildWidget>>(() => ({}));

export const loadWidget = async (guildId: string) => {
  const widget = await client.guilds.getWidget(guildId).catch(() => null);

  if (widget) {
    widgetStore.setState({ [guildId]: widget });
  }
};

export const saveWidget = async (guildId: string, widget: GuildWidget) => {
  widgetStore.setState({ [guildId]: await client.guilds.updateWidget(guildId, widget) });
};

export const useWidget = (guildId: string): GuildWidget | undefined => useStore(widgetStore, (state) => state[guildId]);
