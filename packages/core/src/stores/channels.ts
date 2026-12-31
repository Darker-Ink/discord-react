import type { ChannelUnread } from '@core/events';
import { toChannel, type RawChannel } from '@core/gateway/normalize';
import { isNewer, keyById, omit, updateKey } from '@core/lib';
import type { Channel } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ChannelsState {
  /** Server channels, threads and DMs. */
  channels: Record<string, Channel>;
}

const addChannels = ({ channels }: ChannelsState, added: Channel[]) => ({
  channels: { ...channels, ...keyById(added) },
});

const addRaw = (state: ChannelsState, channel: RawChannel) => addChannels(state, [toChannel(channel)]);

const mergeRaw = (state: ChannelsState, channel: RawChannel) => {
  return addChannels(state, [{ ...state.channels[channel.id], ...toChannel(channel) }]);
};

const removeFromGuild = (channels: Record<string, Channel>, guildId: string) => {
  return Object.fromEntries(Object.entries(channels).filter(([, channel]) => channel.guild_id !== guildId));
};

/** For servers we don't get every message of. */
const applyUnreads = ({ channels }: ChannelsState, unreads: ChannelUnread[]) => ({
  channels: unreads.reduce(
    (updated, { id, ...unread }) => updateKey(updated, id, (channel) => ({ ...channel, ...unread })),
    channels,
  ),
});

const updateRecipients = (
  { channels }: ChannelsState,
  channelId: string,
  update: (recipientIds: string[]) => string[],
) => ({
  channels: updateKey(channels, channelId, (channel) => ({
    ...channel,
    recipient_ids: update(channel.recipient_ids ?? []),
  })),
});

export const createChannelsStore = createEventStore<ChannelsState>({
  initialState: { channels: {} },
  handlers: {
    READY: (_state, { guilds, privateChannels }) => ({
      channels: keyById([...privateChannels, ...guilds.flatMap(({ channels }) => channels)]),
    }),

    READY_SUPPLEMENTAL: (state, { privateChannels }) => addChannels(state, privateChannels),

    GUILD_CREATE: (state, { channels }) => addChannels(state, channels),
    GUILD_DELETE: ({ channels }, { id }) => ({ channels: removeFromGuild(channels, id) }),

    CHANNEL_CREATE: addRaw,
    CHANNEL_UPDATE: mergeRaw,
    CHANNEL_DELETE: ({ channels }, { id }) => ({ channels: omit(channels, id) }),

    CHANNEL_SYNC: (state, { guild_id: guildId, channels }) => {
      return addChannels(
        state,
        channels.map((channel) => toChannel(channel, guildId)),
      );
    },

    THREAD_CREATE: addRaw,
    THREAD_UPDATE: mergeRaw,
    THREAD_DELETE: ({ channels }, { id }) => ({ channels: omit(channels, id) }),

    THREAD_LIST_SYNC: (state, { guild_id: guildId, threads, members = [] }) => {
      const joined = new Map(members.map((member) => [member.id, member]));

      return addChannels(
        state,
        threads.map((thread) => {
          const known = { ...state.channels[thread.id], ...toChannel(thread, guildId) };

          return { ...known, member: joined.get(thread.id) ?? known.member };
        }),
      );
    },

    THREAD_MEMBER_UPDATE: ({ channels }, { guild_id: _guildId, ...member }) => ({
      channels: updateKey(channels, member.id ?? '', (thread) => ({ ...thread, member })),
    }),

    THREAD_LEAVE: ({ channels }, { channelId }) => ({
      channels: updateKey(channels, channelId, (thread) => ({ ...thread, member: undefined })),
    }),

    CHANNEL_UPDATE_PARTIAL: (state, unread) => applyUnreads(state, [unread]),
    CHANNEL_UNREAD_UPDATE: (state, { channel_unread_updates: unreads }) => applyUnreads(state, unreads),
    PASSIVE_UPDATE_V2: (state, { updated_channels: unreads }) => applyUnreads(state, unreads),

    CHANNEL_PINS_UPDATE: (state, { channel_id: id, last_pin_timestamp: timestamp }) => {
      return applyUnreads(state, [{ id, last_pin_timestamp: timestamp }]);
    },

    CHANNEL_RECIPIENT_ADD: (state, { channel_id: channelId, user }) => {
      return updateRecipients(state, channelId, (ids) => [...ids, user.id]);
    },

    CHANNEL_RECIPIENT_REMOVE: (state, { channel_id: channelId, user }) => {
      return updateRecipients(state, channelId, (ids) => ids.filter((id) => id !== user.id));
    },

    MESSAGE_CREATE: (state, { channel_id: channelId, id }) => {
      return isNewer(id, state.channels[channelId]?.last_message_id)
        ? applyUnreads(state, [{ id: channelId, last_message_id: id }])
        : state;
    },

    LOGOUT: () => ({ channels: {} }),
  },
});
