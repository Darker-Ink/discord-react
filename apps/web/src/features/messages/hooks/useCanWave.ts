import { ChannelType, isBlocked, type Channel, type History } from '@discord-react/core';
import { isSystemMessage } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useUser } from '@/shared/hooks/useEntities';

/** Longer conversations are over the hello. */
const MAX_MESSAGES = 25;

/** Whether someone wrote to the user, who never said anything back. */
export const useCanWave = (channel: Channel, { isLoaded, hasMoreBefore, hasMoreAfter, messages }: History) => {
  const userId = useCurrentUser()?.id;
  const recipientId = channel.type === ChannelType.DM ? (channel.recipient_ids?.[0] ?? '') : '';
  const recipient = useUser(recipientId);
  const isRecipientBlocked = useClientStore('relationships', (state) => isBlocked(state, recipientId));

  if (channel.is_message_request || !recipient || recipient.bot || recipient.system || isRecipientBlocked) {
    return false;
  }

  const isWhole = isLoaded && !hasMoreBefore && !hasMoreAfter && messages.length < MAX_MESSAGES;
  const written = messages.filter((message) => !isSystemMessage(message));

  return isWhole && written.length > 0 && written.every(({ author }) => author.id !== userId);
};
