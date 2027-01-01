import type { APIMessage } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The message as it is now. The one that's passed when the client doesn't have it, like one from a search. */
export const useLiveMessage = <Message extends APIMessage>(message: Message): Message => {
  const live = useClientStore('messages', ({ histories }) => {
    return histories[message.channel_id]?.messages.find(({ id }) => id === message.id);
  });

  // Both have Discord's types, only not the same version of them.
  return (live as Message | undefined) ?? message;
};
