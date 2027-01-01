import type { GuildVanityUrl } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

/** The own invite links of servers by server id, once they were asked for. */
const vanityUrlStore = createStore<Record<string, GuildVanityUrl>>(() => ({}));

const store = (guildId: string, link: GuildVanityUrl) => {
  vanityUrlStore.setState({ [guildId]: { ...link, code: link.code ?? '' } });
};

export const loadVanityUrl = async (guildId: string) => {
  const link = await client.guilds.getVanityUrl(guildId).catch(() => null);

  if (link) {
    store(guildId, link);
  }
};

export const saveVanityUrl = async (guildId: string, code: string) => {
  store(guildId, await client.guilds.setVanityUrl(guildId, code));
};

export const useVanityUrl = (guildId: string): GuildVanityUrl | undefined => {
  return useStore(vanityUrlStore, (state) => state[guildId]);
};
