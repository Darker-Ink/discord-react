import type { ActionContext } from '@core/actions/context';
import { DIRECT_MESSAGES, ReadStateType, Routes, SECOND } from '@core/constants';
import { chunk, isThread, wait } from '@core/lib';
import type { Channel } from '@core/types';
import type { Acknowledger } from './createAcknowledger';

const MAX_READ_STATES = 100;

/** Discord's client waits this long between two requests. */
const REQUEST_INTERVAL = SECOND;

/** What's read for the whole server when the server is marked as read. */
const GUILD_FEATURES: number[] = [ReadStateType.GuildEvent, ReadStateType.GuildOnboardingQuestion];

interface BulkEntry {
  /** The id of the server for its features. */
  channel_id: string;

  message_id: string;
  read_state_type: number;
}

/** Marks many things as read with as few requests as possible. */
export const createBulkRead = ({ rest, dispatcher, stores, unreads }: ActionContext, { cancel }: Acknowledger) => {
  const send = async (entries: BulkEntry[]) => {
    for (const [index, part] of chunk(entries, MAX_READ_STATES).entries()) {
      if (index > 0) {
        await wait(REQUEST_INTERVAL);
      }

      await rest.post(Routes.readStates.bulk, { body: { read_states: part }, waitsForRateLimits: true });
    }
  };

  const readChannels = (channels: Channel[]): BulkEntry[] => {
    const { readStates } = stores.readStates.getState();

    const entries = channels.flatMap((channel) => {
      const readState = readStates.get(channel.id);
      const isFollowed = !isThread(channel) || channel.member !== undefined;

      return isFollowed && readState?.latestId && unreads.needsRead(channel, readState)
        ? [{ channel_id: channel.id, message_id: readState.latestId, read_state_type: ReadStateType.Channel }]
        : [];
    });

    if (entries.length > 0) {
      entries.forEach(({ channel_id: id }) => cancel(id));

      dispatcher.dispatch('CHANNELS_READ', {
        reads: entries.map(({ channel_id: channelId, message_id: messageId }) => ({ channelId, messageId })),
      });
    }

    return entries;
  };

  const readFeatures = (guildIds: string[], types = GUILD_FEATURES): BulkEntry[] => {
    const { features } = stores.featureReadStates.getState();

    return types.flatMap((type) =>
      guildIds.flatMap((guildId) => {
        const { latestId, lastReadId } = features[type]?.[guildId] ?? {};

        if (!latestId || latestId === lastReadId) {
          return [];
        }

        dispatcher.dispatch('GUILD_FEATURE_ACK', { resource_id: guildId, ack_type: type, entity_id: latestId });

        return [{ channel_id: guildId, message_id: latestId, read_state_type: type }];
      }),
    );
  };

  /** What's in a category, and the threads in that. */
  const isInside = (channel: Channel, id: string) => {
    const parent = stores.channels.getState().channels[channel.parent_id ?? ''];

    return channel.parent_id === id || parent?.parent_id === id;
  };

  return {
    /** With `DIRECT_MESSAGES` it's for the DMs. */
    readGuilds: (guildIds: string[]) => {
      const { byGuild } = stores.channels.getState();
      const channels = guildIds.flatMap((id) => Object.values(byGuild[id] ?? {}));

      return send([...readChannels(channels), ...readFeatures(guildIds)]);
    },

    /** Only what's unread in them. `eventGuildIds` are for servers whose events are read too. */
    readChannels: (channelIds: string[], eventGuildIds: string[] = []) => {
      const { channels } = stores.channels.getState();
      const events = readFeatures(eventGuildIds, [ReadStateType.GuildEvent]);

      return send([...readChannels(channelIds.flatMap((id) => channels[id] ?? [])), ...events]);
    },

    /** What's in a category or channel: its channels, and the threads that the user joined. */
    readInside: ({ id, guild_id: guildId = DIRECT_MESSAGES }: Channel) => {
      const channels = Object.values(stores.channels.getState().byGuild[guildId] ?? {});

      return send(readChannels(channels.filter((other) => isInside(other, id))));
    },
  };
};
