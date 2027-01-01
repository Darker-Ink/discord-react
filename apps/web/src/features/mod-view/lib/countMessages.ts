import { wait } from '@discord/core';
import { request } from '@/shared/lib/request';
import { getMessageFilters, type MessageKind } from './messageFilters';

export type MessageCounts = Record<MessageKind, number>;

interface CountAnswer {
  tabs?: Record<MessageKind, { total_results: number } | undefined>;

  /** In seconds, when Discord has to index the messages first. */
  retry_after?: number;
}

const DEFAULT_WAIT = 5;

const toTab = (userId: string, kind: MessageKind) => {
  const { has, fileTypes } = getMessageFilters(userId, kind);

  return { author_id: [userId], has, attachment_extension: fileTypes, limit: 1, cursor: null };
};

/** How much someone wrote in a server. */
export const countMessages = async (guildId: string, userId: string, signal: AbortSignal): Promise<MessageCounts> => {
  const { tabs, retry_after: delay } = await request<CountAnswer>('POST', `/guilds/${guildId}/messages/search/tabs`, {
    body: {
      tabs: {
        messages: toTab(userId, 'messages'),
        links: toTab(userId, 'links'),
        media: toTab(userId, 'media'),
      },

      track_exact_total_hits: true,
      include_nsfw: true,
    },

    signal,
  });

  if (!tabs) {
    await wait((delay || DEFAULT_WAIT) * 1000);
    signal.throwIfAborted();

    return countMessages(guildId, userId, signal);
  }

  return {
    messages: tabs.messages?.total_results ?? 0,
    links: tabs.links?.total_results ?? 0,
    media: tabs.media?.total_results ?? 0,
  };
};
