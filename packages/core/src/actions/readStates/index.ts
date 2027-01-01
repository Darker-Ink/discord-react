import type { ActionContext } from '@core/actions/context';
import type { SettingsActions } from '@core/actions/settings';
import type { ThreadActions } from '@core/actions/threads';
import { ReadStateType, Routes } from '@core/constants';
import { getSnowflakeAt, isCategory, isForum } from '@core/lib';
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

  const markFeatureRead = async (type: number, guildId: string, entityId?: string) => {
    const { latestId, lastReadId } = stores.featureReadStates.getState().features[type]?.[guildId] ?? {};
    const readId = entityId ?? latestId;

    if (readId && readId !== lastReadId) {
      dispatcher.dispatch('GUILD_FEATURE_ACK', { resource_id: guildId, ack_type: type, entity_id: readId });

      await rest
        .post(Routes.readStates.guildFeature(guildId, type, readId), { waitsForRateLimits: true })
        .catch(() => undefined);
    }
  };

  return {
    /** For a category it's the channels in it, and the threads that the user joined. */
    markRead: async (channelId: string) => {
      const channel = stores.channels.getState().channels[channelId];

      if (!channel) {
        return;
      }

      if (isCategory(channel)) {
        await readInside(channel);
      } else if (isForum(channel)) {
        // It's for the messages in its posts too, so it's everything until now.
        acknowledger.read(channelId, { messageId: getSnowflakeAt(Date.now()), isExplicit: true, isForced: true });
      } else {
        acknowledger.read(channelId, { isExplicit: true });
      }
    },

    /** What's newer stays unread. */
    markReadUntil: async (channelId: string, messageId: string) => {
      acknowledger.read(channelId, { messageId, isExplicit: true, isForced: true });
    },

    markChannelsRead: readChannels,
    ...createMarkUnread(context, acknowledger, threads),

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

    /** Call it when the user looks at the events of a server. An older `eventId` makes the ones after it new again. */
    markEventsRead: (guildId: string, eventId?: string) => markFeatureRead(ReadStateType.GuildEvent, guildId, eventId),

    /** Call it when the user saw the questions in "Channels & Roles". */
    markQuestionsRead: (guildId: string) => markFeatureRead(ReadStateType.GuildOnboardingQuestion, guildId),
  };
};

export type ReadStateActions = ReturnType<typeof createReadStateActions>;
