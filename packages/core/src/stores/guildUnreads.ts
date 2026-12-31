import { createStore, type StoreApi } from 'zustand/vanilla';
import { isThread } from '@core/lib';
import { canViewChannel } from '@core/permissions';
import type { Channel } from '@core/types';
import { getGuildUnread, type GuildUnreadState } from '@core/unreads';
import type { ChannelsState } from './channels';
import type { CurrentUserState } from './currentUser';
import type { GuildsState } from './guilds';
import type { GuildSettingsState } from './guildSettings';
import type { MembersState } from './members';
import type { ReadStatesState } from './readStates';

export interface GuildUnreadsState {
  /** By server id. */
  unreads: Record<string, GuildUnreadState>;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  guilds: StoreApi<GuildsState>;
  members: StoreApi<MembersState>;
  channels: StoreApi<ChannelsState>;
  readStates: StoreApi<ReadStatesState>;
  guildSettings: StoreApi<GuildSettingsState>;
}

const isSame = (a: GuildUnreadState | undefined, b: GuildUnreadState) => {
  return a?.isUnread === b.isUnread && a.mentionCount === b.mentionCount;
};

const calculateUnreads = (stores: UsedStores, previous: GuildUnreadsState): GuildUnreadsState => {
  const userId = stores.currentUser.getState().user?.id ?? '';
  const { guilds } = stores.guilds.getState();
  const { members } = stores.members.getState();
  const { channels } = stores.channels.getState();
  const { readStates } = stores.readStates.getState();
  const { settings } = stores.guildSettings.getState();

  const channelsByGuild = Map.groupBy(Object.values(channels), ({ guild_id: guildId }) => guildId);

  const isVisible = (channel: Channel) => {
    const guild = guilds[channel.guild_id ?? ''];

    // Only threads the user joined count.
    const source = isThread(channel) ? channel.member && channels[channel.parent_id ?? ''] : channel;

    return Boolean(source) && canViewChannel(guild, source!, members[guild.id]?.[userId], userId);
  };

  const entries = Object.values(guilds).map((guild) => {
    const visible = (channelsByGuild.get(guild.id) ?? []).filter(isVisible);
    const unread = getGuildUnread(visible, readStates, settings[guild.id], guild);
    const known = previous.unreads[guild.id];

    return [guild.id, isSame(known, unread) ? known : unread] as const;
  });

  return { unreads: Object.fromEntries(entries) };
};

/** Follows the other stores, so the server list doesn't have to look at every channel. */
export const createGuildUnreadsStore = (stores: UsedStores): StoreApi<GuildUnreadsState> => {
  const store = createStore<GuildUnreadsState>(() => ({ unreads: {} }));
  let isScheduled = false;

  const update = () => {
    isScheduled = false;
    store.setState((state) => calculateUnreads(stores, state));
  };

  /** One event can change several stores. */
  const schedule = () => {
    if (!isScheduled) {
      isScheduled = true;
      queueMicrotask(update);
    }
  };

  for (const used of Object.values(stores) as StoreApi<unknown>[]) {
    used.subscribe(schedule);
  }

  return store;
};
