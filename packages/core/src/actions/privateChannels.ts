import { ME, Routes } from '@core/constants';
import { chunk } from '@core/lib';
import type { RawChannel } from '@core/gateway/normalize';
import type { Channel, Message } from '@core/types';
import type { ActionContext } from './context';
import { createBatch } from './createBatch';

/** Creating a conversation twice gives the same one for DMs, so it can be sent again when the connection fails. */
const CREATE_RETRIES = 3;

/** How many messages of message requests can be loaded at once. */
const MAX_PREVIEWS = 25;

/** The same for turning them down. */
const MAX_REJECTED = 50;

/** What the user thinks of a message request. */
const Consent = {
  Pending: 1,
  Accepted: 2,
} as const;

interface CreateOptions {
  /** Where in the app it happened, like `Friends`. */
  location?: string;
}

export interface GroupChanges {
  /** Empty for the names of its people. */
  name?: string | null;

  /** A data URI. Null removes it. */
  icon?: string | null;
}

/** DMs and group DMs. What works in every channel is in `channels`. */
export const createPrivateChannelActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const getChannel = (channelId: string): Channel | undefined => stores.channels.getState().channels[channelId];

  const change = (channelId: string, changes: Partial<Channel>) => {
    dispatcher.dispatch('PRIVATE_CHANNEL_CHANGE', { channelId, changes });
  };

  /** Shows a change right away, and the old values again when Discord doesn't take it. */
  const changeOptimistically = async (channelId: string, changes: Partial<Channel>, send: () => Promise<unknown>) => {
    const channel = getChannel(channelId);
    const names = Object.keys(changes) as (keyof Channel)[];
    const previous = Object.fromEntries(names.map((name) => [name, channel?.[name]])) as Partial<Channel>;

    change(channelId, changes);

    try {
      await send();
    } catch (error) {
      change(channelId, previous);

      throw error;
    }
  };

  const loadPreview = createBatch(MAX_PREVIEWS, async (channelIds) => {
    const loaded = await rest.get<{ channel_id: string; message_preview: Message | null }[]>(
      Routes.privateChannels.requestData,
      { query: { channel_ids: channelIds } },
    );

    const messages = Object.fromEntries(loaded.map((preview) => [preview.channel_id, preview.message_preview]));

    dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', {
      latest: Object.fromEntries(channelIds.map((id) => [id, messages[id] ?? null])),
    });
  });

  const create = async (userIds: string[], { location }: CreateOptions) => {
    const channel = await rest.post<RawChannel>(Routes.privateChannels.all, {
      body: { recipients: userIds },
      context: { location },
      retries: CREATE_RETRIES,
    });

    dispatcher.dispatch('CHANNEL_CREATE', channel);

    return channel.id;
  };

  const edit = (channelId: string, changes: GroupChanges) =>
    rest.patch(Routes.channels.root(channelId), { body: changes });

  const setConsent = (channelId: string, consent: number) => {
    return rest.put(Routes.privateChannels.recipient(channelId, ME), { body: { consent_status: consent } });
  };

  const addRecipient = async (channelId: string, userId: string, { location }: CreateOptions) => {
    const group = await rest.put<RawChannel | undefined>(Routes.privateChannels.recipient(channelId, userId), {
      context: { location },
    });

    if (!group?.id) {
      return channelId;
    }

    dispatcher.dispatch('CHANNEL_CREATE', group);

    return group.id;
  };

  return {
    /** Returns the id of the DM with someone, and makes it when there's none. */
    open: async (userId: string, options: CreateOptions = {}) => {
      const knownId = stores.privateChannels.getState().directMessageIds[userId];

      return knownId && getChannel(knownId) ? knownId : create([userId], options);
    },

    /** Returns the new group's id. */
    createGroup: async (userIds: string[], { name, icon, ...options }: CreateOptions & GroupChanges = {}) => {
      const channelId = await create(userIds, options);

      if (name || icon) {
        await edit(channelId, { ...(name && { name }), ...(icon && { icon }) });
      }

      return channelId;
    },

    /** Makes a group with one other person, who the user may have a DM with already. Returns its id. */
    createGroupWith: async (userId: string, { location }: CreateOptions = {}) => {
      const channel = await rest.post<RawChannel>(Routes.privateChannels.groupWithOne, {
        body: { recipient_id: userId },
        context: { location },
        retries: CREATE_RETRIES,
      });

      dispatcher.dispatch('CHANNEL_CREATE', channel);

      return channel.id;
    },

    /** Changes the name or the icon of a group. */
    edit,

    /** Returns the channel's id, because adding someone to a DM makes a new group. */
    addRecipients: async (channelId: string, userIds: string[], options: CreateOptions = {}) => {
      let currentId = channelId;

      for (const userId of userIds) {
        currentId = await addRecipient(currentId, userId, options);
      }

      return currentId;
    },

    removeRecipient: (channelId: string, userId: string) => {
      return rest.delete(Routes.privateChannels.recipient(channelId, userId));
    },

    transferOwnership: (channelId: string, userId: string) => {
      return rest.patch(Routes.channels.root(channelId), { body: { owner: userId } });
    },

    /** Leaves a group or hides a DM. The others in a group aren't told when it's silent. */
    close: async (channelId: string, { isSilent = false } = {}) => {
      const channel = getChannel(channelId);

      if (channel) {
        dispatcher.dispatch('CHANNEL_DELETE', channel);
      }

      try {
        await rest.delete(Routes.channels.root(channelId), { query: { silent: isSilent } });
      } catch (error) {
        if (channel) {
          dispatcher.dispatch('CHANNEL_CREATE', channel);
        }

        throw error;
      }
    },

    /** Nobody is told about it. */
    leaveGroups: (channelIds: string[]) => {
      return rest.post(Routes.privateChannels.leaveBulk, { body: { channel_ids: channelIds } });
    },

    /** Gets the message of a message request, for `messagePreviews`. A known one isn't loaded again. */
    loadRequestPreview: async (channelId: string) => {
      if (!(channelId in stores.messagePreviews.getState().latest)) {
        await loadPreview(channelId);
      }
    },

    /** Moves a message request to the DMs, or a request out of the spam. */
    acceptRequest: (channelId: string) => {
      return changeOptimistically(channelId, { is_message_request: false, is_spam: false }, () => {
        return setConsent(channelId, Consent.Accepted);
      });
    },

    /** Moves it from the spam to the other requests. */
    markNotSpam: (channelId: string) => {
      return changeOptimistically(channelId, { is_message_request: true, is_spam: false }, () => {
        return setConsent(channelId, Consent.Pending);
      });
    },

    rejectRequest: (channelId: string) => rest.delete(Routes.privateChannels.recipient(channelId, ME)),

    rejectRequests: async (channelIds: string[]) => {
      for (const ids of chunk(channelIds, MAX_REJECTED)) {
        await rest.put(Routes.privateChannels.rejectRequests, { body: { channel_ids: ids } });
      }
    },

    /** Hides the warnings that Discord shows in a DM with someone suspicious. */
    dismissSafetyWarnings: (channelId: string, warningIds: string[]) => {
      const warnings = getChannel(channelId)?.safety_warnings ?? [];
      const time = new Date().toISOString();

      const dismissed = warnings.map((warning) => {
        return warningIds.includes(warning.id) ? { ...warning, dismiss_timestamp: time } : warning;
      });

      return changeOptimistically(channelId, { safety_warnings: dismissed }, () => {
        return rest.post(Routes.privateChannels.ackSafetyWarnings(channelId), {
          body: { warning_ids: warningIds },
          waitsForRateLimits: true,
        });
      });
    },

    /** Hides the warning about blocked people in a group. */
    dismissBlockedUserWarning: (channelId: string) => {
      return changeOptimistically(channelId, { blocked_user_warning_dismissed: true }, () => {
        return rest.post(Routes.privateChannels.ackBlockedUserWarning(channelId));
      });
    },
  };
};

export type PrivateChannelActions = ReturnType<typeof createPrivateChannelActions>;
