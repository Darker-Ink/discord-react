import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';
import type { MentionFilter } from '@core/stores';
import type { Message } from '@core/types';

const PAGE_SIZE = 25;

/** The list of messages that mentioned the user. */
export const createMentionActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** An older answer can arrive after the filter changed. */
  let request = 0;

  const load = async (filter: MentionFilter, before?: string) => {
    request += 1;

    const current = request;

    dispatcher.dispatch('MENTIONS_CHANGE', {
      change: { filter, isLoading: true, hasFailed: false },
      replaces: before === undefined,
    });

    try {
      const messages = await rest.get<Message[]>(Routes.me.mentions, {
        query: {
          before,
          limit: PAGE_SIZE,
          guild_id: filter.guildId,
          roles: filter.roles,
          everyone: filter.everyone,
        },
      });

      if (current === request) {
        dispatcher.dispatch('MENTIONS_CHANGE', {
          change: { isLoading: false, isLoaded: true, hasMore: messages.length >= PAGE_SIZE },
          messages,
          replaces: before === undefined,
        });
      }
    } catch {
      if (current === request) {
        dispatcher.dispatch('MENTIONS_CHANGE', { change: { isLoading: false, hasFailed: true } });
      }
    }
  };

  dispatcher.subscribe('LOGOUT', () => {
    request += 1;
  });

  return {
    /** Starts from the newest ones. */
    loadMentions: (filter: Partial<MentionFilter> = {}) => {
      return load({ ...stores.recentMentions.getState().filter, ...filter });
    },

    loadMoreMentions: async () => {
      const { messages, filter, hasMore, isLoading } = stores.recentMentions.getState();

      if (hasMore && !isLoading) {
        await load(filter, messages.at(-1)?.id);
      }
    },

    /** Takes one out of the list, on every device. */
    dismissMention: async (messageId: string) => {
      dispatcher.dispatch('RECENT_MENTION_DELETE', { message_id: messageId });
      await rest.delete(Routes.me.mention(messageId));
    },
  };
};
