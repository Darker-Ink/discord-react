import type { Message } from '@discord-react/core';
import { useRowResolvers } from '@/features/messages/hooks/useRowResolvers';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { MessagePreview as Preview } from '@/shared/components/MessagePreview';
import { useChannel } from '@/shared/hooks/useEntities';

/** A message from the store that can't be clicked, for a question about it. */
export const MessagePreview = ({ message }: { message: Message }) => {
  const guildId = useChannel(message.channel_id)?.guild_id ?? null;
  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId);

  return <Preview message={{ ...shown, reactions: [] }} resolvers={resolvers} />;
};
