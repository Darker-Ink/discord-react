import type { StoreApi } from 'zustand/vanilla';
import { DIRECT_MESSAGES } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import type { ThreadPerson } from '@core/events/gateway/threads';
import { toChannel, type ArrivedChannel, type GuildBundle, type RawChannel } from '@core/gateway/normalize';
import { isActiveThread, isThread, omit, sortRecipients } from '@core/lib';
import type { Channel, ThreadMember } from '@core/types';
import { createEventStore } from './createEventStore';
import type { CurrentUserState } from './currentUser';

type ChannelsById = Record<string, Channel>;

/** What changes with messages is in `readStates` and `threadMessages`, so this one changes rarely. */
export interface ChannelsState {
  /** Server channels, threads and DMs. */
  channels: ChannelsById;

  /** The same channels by server id, `DIRECT_MESSAGES` for DMs. They stay the same object while other servers change. */
  byGuild: Record<string, ChannelsById>;

  /** Servers with all of their active threads. For others it's only the ones that the user joined. */
  guildsWithAllThreads: Record<string, true>;
}

const NO_CHANNELS: ChannelsState = { channels: {}, byGuild: {}, guildsWithAllThreads: {} };

/** Live parts of a channel have their own stores. */
const toStored = (arrived: ArrivedChannel): Channel => {
  const {
    last_message_id: _message,
    last_pin_timestamp: _pin,
    message_count: _count,
    most_recent_message: _recent,
    ...channel
  } = arrived;

  return channel;
};

/** Undefined removes a channel. */
const change = (state: ChannelsState, changes: ReadonlyMap<string, Channel | undefined>): ChannelsState => {
  if (changes.size === 0) {
    return state;
  }

  const channels = { ...state.channels };
  const byGuild = { ...state.byGuild };
  const copied = new Set<string>();

  const getGuildChannels = (guildId: string) => {
    if (!copied.has(guildId)) {
      copied.add(guildId);
      byGuild[guildId] = { ...byGuild[guildId] };
    }

    return byGuild[guildId];
  };

  for (const [id, channel] of changes) {
    const guildId = (channel ?? channels[id])?.guild_id ?? DIRECT_MESSAGES;

    if (channel) {
      channels[id] = channel;
      getGuildChannels(guildId)[id] = channel;
    } else {
      delete channels[id];
      delete getGuildChannels(guildId)[id];
    }
  }

  return { ...state, channels, byGuild };
};

const set = (state: ChannelsState, channels: Channel[]) => change(state, new Map(channels.map((it) => [it.id, it])));

const remove = (state: ChannelsState, ids: string[]) => change(state, new Map(ids.map((id) => [id, undefined])));

/** Keeps what the update doesn't have, like the user's membership of a thread. */
const merge = (state: ChannelsState, channels: RawChannel[], guildId?: string) => {
  return set(
    state,
    channels.map((channel) => ({ ...state.channels[channel.id], ...toStored(toChannel(channel, guildId)) })),
  );
};

const update = (state: ChannelsState, id: string, changes: Partial<Channel>) => {
  const channel = state.channels[id];

  return channel ? set(state, [{ ...channel, ...changes }]) : state;
};

const updateRecipients = (state: ChannelsState, id: string, getIds: (recipientIds: string[]) => string[]) => {
  return update(state, id, { recipient_ids: getIds(state.channels[id]?.recipient_ids ?? []) });
};

const removeGuild = (state: ChannelsState, guildId: string): ChannelsState => {
  const removed = remove(state, Object.keys(state.byGuild[guildId] ?? {}));

  return {
    channels: removed.channels,
    byGuild: omit(removed.byGuild, guildId),
    guildsWithAllThreads: omit(removed.guildsWithAllThreads, guildId),
  };
};

const addGuilds = (state: ChannelsState, bundles: GuildBundle[]): ChannelsState => {
  const complete = bundles.filter(({ hasAllThreads }) => hasAllThreads).map(({ guild }) => [guild.id, true] as const);

  return {
    ...set(
      state,
      bundles.flatMap(({ channels }) => channels.map(toStored)),
    ),
    guildsWithAllThreads: { ...state.guildsWithAllThreads, ...Object.fromEntries(complete) },
  };
};

const addMember = (threads: RawChannel[], members: ThreadMember[] = []) => {
  const byThread = new Map(members.map((member) => [member.id, member]));

  return threads.map((thread) => ({ ...thread, member: thread.member ?? byThread.get(thread.id) }));
};

export const createChannelsStore = (
  dispatcher: AppDispatcher,
  { currentUser }: { currentUser: StoreApi<CurrentUserState> },
) => {
  const isViewer = (userId: string | undefined) => userId !== undefined && userId === currentUser.getState().user?.id;

  const getThreadIds = ({ byGuild }: ChannelsState, guildId: string, parentIds?: string[]) => {
    const threads = Object.values(byGuild[guildId] ?? {}).filter(isThread);

    return threads.filter(({ parent_id: id }) => !parentIds || parentIds.includes(id ?? ''));
  };

  return createEventStore<ChannelsState>({
    initialState: NO_CHANNELS,
    handlers: {
      READY: (_state, { guilds, privateChannels }) => {
        return addGuilds(set(NO_CHANNELS, privateChannels.map(toStored)), guilds);
      },

      READY_SUPPLEMENTAL: (state, { privateChannels }) => set(state, privateChannels.map(toStored)),

      // A server that was down can have other channels now.
      GUILD_CREATE: (state, bundle) => addGuilds(removeGuild(state, bundle.guild.id), [bundle]),
      GUILD_DELETE: (state, { id }) => removeGuild(state, id),

      CHANNEL_CREATE: (state, channel) => set(state, [toStored(toChannel(channel))]),
      CHANNEL_UPDATE: (state, channel) => merge(state, [channel]),

      CHANNEL_DELETE: (state, { id, guild_id: guildId }) => {
        const threads = guildId ? getThreadIds(state, guildId, [id]) : [];

        return remove(state, [id, ...threads.map((thread) => thread.id)]);
      },

      CHANNEL_SYNC: (state, { guild_id: guildId, channels }) => merge(state, channels, guildId),

      THREAD_CREATE: (state, { newly_created: _isNew, ...thread }) => merge(state, [thread]),
      THREAD_UPDATE: (state, thread) => merge(state, [thread]),
      THREAD_DELETE: (state, { id }) => remove(state, [id]),

      THREAD_LIST_SYNC: (state, { guild_id: guildId, channel_ids: parentIds, threads, members }) => {
        const listedIds = new Set(threads.map(({ id }) => id));

        // It has every active thread of these channels, so the others were archived, deleted or hidden.
        const missing = getThreadIds(state, guildId, parentIds).filter((thread) => {
          return isActiveThread(thread) && !listedIds.has(thread.id);
        });

        const synced = merge(
          remove(
            state,
            missing.map(({ id }) => id),
          ),
          addMember(threads, members),
          guildId,
        );

        return parentIds
          ? synced
          : { ...synced, guildsWithAllThreads: { ...synced.guildsWithAllThreads, [guildId]: true } };
      },

      THREADS_LOADED: (state, { guildId, threads, members }) => merge(state, addMember(threads, members), guildId),

      THREAD_MEMBER_UPDATE: (state, { guild_id: _guildId, ...member }) => {
        return isViewer(member.user_id) ? update(state, member.id ?? '', { member }) : state;
      },

      THREAD_MEMBERSHIP_CHANGE: (state, { threadId, member }) => update(state, threadId, { member }),

      THREAD_MEMBERS_UPDATE: (state, payload) => {
        const { id, member_count: memberCount, added_members: added = [], removed_member_ids: removed = [] } = payload;
        const own = added.find(({ user_id: userId }) => isViewer(userId));
        const { member: _member, presence: _presence, ...membership } = own ?? ({} as ThreadPerson);

        return update(state, id, {
          member_count: memberCount,
          ...(payload.member_ids_preview && { member_ids_preview: payload.member_ids_preview }),
          ...(own && { member: membership }),
          ...(removed.some(isViewer) && { member: undefined }),
        });
      },

      PRIVATE_CHANNEL_CHANGE: (state, { channelId, changes }) => update(state, channelId, changes),

      CHANNEL_RECIPIENT_ADD: (state, { channel_id: id, user, nick }) => {
        const added = updateRecipients(state, id, (ids) => sortRecipients([...new Set([...ids, user.id])], id));

        return nick ? update(added, id, { nicks: { ...added.channels[id]?.nicks, [user.id]: nick } }) : added;
      },

      CHANNEL_RECIPIENT_REMOVE: (state, { channel_id: id, user }) => {
        return updateRecipients(state, id, (ids) => ids.filter((recipientId) => recipientId !== user.id));
      },

      // Threads of loaded messages, so that they can be shown under them.
      MESSAGES_LOADED: (state, { messages }) => {
        const threads = messages.flatMap(({ thread }) => (thread ? [thread as RawChannel] : []));

        return merge(
          state,
          threads.filter(({ id }) => !(id in state.channels)),
        );
      },

      LOGOUT: () => NO_CHANNELS,
    },
  })(dispatcher);
};
