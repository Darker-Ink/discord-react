import { useStore } from 'zustand';
import { composerStore } from '@/features/composer/lib/composerStore';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What the next message replies to. It's gone when that message gets deleted. */
export const usePendingReply = (channelId: string) => {
  const reply = useStore(composerStore, ({ replies }) => replies[channelId]);

  const message = useClientStore('messages', ({ histories }) => {
    return reply && histories[channelId]?.messages.find(({ id }) => id === reply.messageId);
  });

  return reply && message ? { message, mention: reply.mention } : null;
};
