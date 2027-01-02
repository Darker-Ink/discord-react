import type { Message } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const NO_MESSAGES: Message[] = [];

/** What someone wrote first in an open conversation, or the longest of it when that was more than one message. */
export const useLongestFirstMessage = (channelId: string, authorId: string) => {
  const messages = useClientStore('messages', ({ histories }) => histories[channelId]?.messages ?? NO_MESSAGES);
  const end = messages.findIndex(({ author }) => author.id !== authorId);

  const [first = messages.find(({ author }) => author.id === authorId), ...others] =
    end < 0 ? messages : messages.slice(0, end);

  return others.reduce((longest, message) => {
    return longest && message.content.length > longest.content.length ? message : longest;
  }, first);
};
