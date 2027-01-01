import type { Message } from '@discord/core';
import {
  Message as MessageView,
  renderEmbedMarkdown,
  renderMessageMarkdown,
  type RenderMessageMarkdown,
} from 'discord-mana';
import { toggleReaction } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { useChannel } from '@/shared/hooks/useEntities';

interface StaticMessageProps {
  message: Message;

  /** Reactions are left out without it. */
  hasReactions?: boolean;

  /** Shows the thread that was made from it. */
  hasThread?: boolean;

  renderMarkdown?: RenderMessageMarkdown;
}

/** A message outside of the chat, with nothing or not much to do with it. */
export const StaticMessage = ({
  message,
  hasReactions = false,
  hasThread = true,
  renderMarkdown = renderMessageMarkdown,
}: StaticMessageProps) => {
  const guildId = useChannel(message.channel_id)?.guild_id ?? null;
  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId);

  return (
    <MessageView
      message={hasReactions ? shown : { ...shown, reactions: [] }}
      resolvers={resolvers}
      thread={hasThread ? undefined : null}
      renderMarkdown={renderMarkdown}
      renderEmbedMarkdown={renderEmbedMarkdown}
      onReactionClick={
        hasReactions
          ? (emoji, { burst }) => toggleReaction(message, emoji, { isBurst: burst, location: ReactionLocation.Inline })
          : undefined
      }
      shouldDisableInteractiveComponents
    />
  );
};
