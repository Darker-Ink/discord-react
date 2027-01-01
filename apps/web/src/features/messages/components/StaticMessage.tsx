import { Permissions, type Message } from '@discord/core';
import {
  Message as MessageView,
  renderEmbedMarkdown,
  renderMessageMarkdown,
  type RenderMessageMarkdown,
} from 'discord-mana';
import type { ReactNode } from 'react';
import { toggleReaction } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { AddReactionButton } from './AddReactionButton';

interface StaticMessageProps {
  message: Message;

  /** Reactions are left out without it. */
  hasReactions?: boolean;

  /** Shows the thread that was made from it. */
  hasThread?: boolean;

  /** Continues the message above it without this. */
  isGroupStart?: boolean;

  /** Lets the user add other reactions, where that's allowed. */
  canAddReactions?: boolean;

  renderMarkdown?: RenderMessageMarkdown;

  /** In place of the text. */
  children?: ReactNode;
}

/** A message outside of the chat, with nothing or not much to do with it. */
export const StaticMessage = ({
  message,
  hasReactions = false,
  hasThread = true,
  isGroupStart,
  canAddReactions = false,
  renderMarkdown = renderMessageMarkdown,
  children,
}: StaticMessageProps) => {
  const channel = useChannel(message.channel_id);
  const isPost = useIsPost(channel);
  const guildId = channel?.guild_id ?? null;
  const shown = useShownMessage(message, guildId);
  const resolvers = useRowResolvers(message, guildId);

  const canReact = usePermissions(message.channel_id).can(Permissions.AddReactions) && canAddReactions;

  return (
    <MessageView
      message={hasReactions ? shown : { ...shown, reactions: [] }}
      resolvers={resolvers}
      isOriginalPoster={isPost && channel?.owner_id === message.author.id}
      thread={hasThread ? undefined : null}
      renderMarkdown={renderMarkdown}
      renderEmbedMarkdown={renderEmbedMarkdown}
      onReactionClick={
        hasReactions
          ? (emoji, { burst }) => toggleReaction(message, emoji, { isBurst: burst, location: ReactionLocation.Inline })
          : undefined
      }
      addReactionButton={canReact ? <AddReactionButton message={message} /> : undefined}
      isGroupStart={isGroupStart}
      shouldDisableInteractiveComponents
    >
      {children}
    </MessageView>
  );
};
