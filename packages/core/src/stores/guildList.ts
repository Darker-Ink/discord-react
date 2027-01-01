import type { StoreApi } from 'zustand/vanilla';
import { createEntries, type GuildListEntry } from '@core/guildList';
import { isEqual } from '@core/lib';
import { createDerivedStore } from './createDerivedStore';
import type { GuildsState } from './guilds';
import type { UserSettingsState } from './userSettings';

export interface GuildListState {
  /** Servers and folders in the user's order. */
  entries: GuildListEntry[];
}

interface UsedStores {
  guilds: StoreApi<GuildsState>;
  userSettings: StoreApi<UserSettingsState>;
}

/** For servers without a saved place: the newest is first. The ones that are down keep their place. */
export const getNewestGuildIds = ({ guilds, unavailableIds }: GuildsState) => {
  return [...Object.keys(guilds).reverse(), ...unavailableIds.filter((id) => !(id in guilds))];
};

export const createGuildListStore = ({ guilds, userSettings }: UsedStores): StoreApi<GuildListState> => {
  return createDerivedStore<GuildListState>([guilds, userSettings], { entries: [] }, (previous) => {
    const saved = userSettings.getState().settings?.guildFolders;
    const entries = createEntries(saved, getNewestGuildIds(guilds.getState()));

    return isEqual(previous.entries, entries) ? previous : { entries };
  });
};
