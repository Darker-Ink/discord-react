import type { BasicGuild } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { client } from './client';

/** Servers that the user isn't in, by id. Null while one loads and when Discord doesn't tell. */
export const basicGuilds = createStore<Record<string, BasicGuild | null>>(() => ({}));

export const loadBasicGuild = async (guildId: string) => {
  if (guildId in basicGuilds.getState()) {
    return;
  }

  basicGuilds.setState({ [guildId]: null });

  try {
    basicGuilds.setState({ [guildId]: await client.guilds.getBasic(guildId) });
  } catch {
    // The message is shown without where it's from.
  }
};
