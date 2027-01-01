import { ChannelType, ME, Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import type { ActionContext } from './context';
import { createTypingActions } from './typing';

/** One of the answers to a message request. */
const CONSENT_ACCEPTED = 2;

export const createChannelActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;

  return {
    ...createTypingActions(context),

    /** Returns the id of the DM with someone, and makes it when there's none. */
    openDirectMessage: async (userId: string) => {
      const known = Object.values(stores.channels.getState().channels).find(({ type, recipient_ids: ids = [] }) => {
        return type === ChannelType.DM && ids.includes(userId);
      });

      if (known) {
        return known.id;
      }

      const channel = await rest.post<RawChannel>(Routes.privateChannels.all, { body: { recipients: [userId] } });

      dispatcher.dispatch('CHANNEL_CREATE', channel);

      return channel.id;
    },

    /** Moves a message request to the DMs. */
    acceptMessageRequest: (channelId: string) => {
      return rest.put(Routes.privateChannels.recipient(channelId, ME), { body: { consent_status: CONSENT_ACCEPTED } });
    },

    rejectMessageRequest: (channelId: string) => rest.delete(Routes.privateChannels.recipient(channelId, ME)),

    /** Leaves a group DM or hides a DM. The others in a group aren't told when it's silent. */
    close: (channelId: string, { isSilent = false } = {}) => {
      return rest.delete(Routes.channels.root(channelId), { query: { silent: isSilent } });
    },
  };
};
