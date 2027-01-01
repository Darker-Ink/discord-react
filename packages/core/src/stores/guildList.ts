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

/** Also the ones that are down, so they keep their place. The server that was joined last is first. */
export const getGuildIdsByJoinTime = ({ guilds, unavailableIds }: GuildsState) => {
  const newest = Object.values(guilds).sort(
    (a, b) => Number(new Date(b.joined_at ?? 0)) - Number(new Date(a.joined_at ?? 0)),
  );

  return [...newest.map(({ id }) => id), ...unavailableIds.filter((id) => !(id in guilds))];
};

export const createGuildListStore = ({ guilds, userSettings }: UsedStores): StoreApi<GuildListState> => {
  return createDerivedStore<GuildListState>([guilds, userSettings], { entries: [] }, (previous) => {
    const saved = userSettings.getState().settings?.guildFolders;
    const entries = createEntries(saved, getGuildIdsByJoinTime(guilds.getState()));

    return isEqual(previous.entries, entries) ? previous : { entries };
  });
};
