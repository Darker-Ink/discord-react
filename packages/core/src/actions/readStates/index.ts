import type { ActionContext } from '@core/actions/context';
import type { SettingsActions } from '@core/actions/settings';
import type { ThreadActions } from '@core/actions/threads';
import { ReadStateType, Routes } from '@core/constants';
import { isForum, getSnowflakeAt } from '@core/lib';
import { cleanUpReadStates } from './cleanUpReadStates';
import { createAcknowledger } from './createAcknowledger';
import { createBulkRead } from './createBulkRead';
import { createMarkUnread } from './markUnread';

/** What the user is looking at is read by itself, see `views`. These are for everything they do on purpose. */
export const createReadStateActions = (
  context: ActionContext,
  threads: ThreadActions,
  { dismissSuggested }: SettingsActions,
) => {
  const { rest, dispatcher, stores } = context;
  const acknowledger = createAcknowledger(context);
  const { readGuilds, readChannels, readInside } = createBulkRead(context, acknowledger);

  cleanUpReadStates(context);

  return {
    /** Also everything in it: the channels of a category, and the threads that the user joined. */
    markRead: async (channelId: string) => {
      const channel = stores.channels.getState().channels[channelId];

      if (!channel) {
        return;
      }

      // Posts can arrive late, so for forums it's everything until now.
      const messageId = isForum(channel) ? getSnowflakeAt(Date.now()) : undefined;

      acknowledger.read(channelId, { messageId, isExplicit: true });
      await readInside(channel);
    },

    markUnread: createMarkUnread(context, acknowledger, threads),

    /** Takes channels that the user didn't pick out of the channel list again, until something new is in them. */
    clearSuggested: async (guildId: string, channelIds: string[]) => {
      dismissSuggested(guildId);
      await readChannels(channelIds);
    },

    /** All channels, joined threads and events of these servers. */
    markGuildsRead: (guildIds: string[]) => readGuilds(guildIds),

    /** Call it when the user looks at the pins. */
    markPinsRead: async (channelId: string) => {
      const { latestPin, lastReadPin } = stores.readStates.getState().readStates.get(channelId) ?? {};

      if (latestPin && latestPin !== lastReadPin) {
        dispatcher.dispatch('CHANNEL_PINS_ACK', { channel_id: channelId, timestamp: latestPin });
        await rest.post(Routes.readStates.pins(channelId), { waitsForRateLimits: true }).catch(() => undefined);
      }
    },

    /** Call it when the user looks at the events of a server. */
    markEventsRead: async (guildId: string) => {
      const type = ReadStateType.GuildEvent;
      const { latestId, lastReadId } = stores.featureReadStates.getState().features[type]?.[guildId] ?? {};

      if (latestId && latestId !== lastReadId) {
        dispatcher.dispatch('GUILD_FEATURE_ACK', { resource_id: guildId, ack_type: type, entity_id: latestId });

        await rest
          .post(Routes.readStates.guildFeature(guildId, type, latestId), { waitsForRateLimits: true })
          .catch(() => undefined);
      }
    },
  };
};
