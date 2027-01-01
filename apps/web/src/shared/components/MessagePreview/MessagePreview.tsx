import type { Message as ClientMessage } from '@discord/core';
import clsx from 'clsx';
import { Message, renderEmbedMarkdown, renderMessageMarkdown, type APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import { useChannel, useMember } from '@/shared/hooks/useEntities';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import styles from './MessagePreview.module.css';

export interface MessagePreviewProps {
  message: APIMessage;

  /** Without its own background, for inside another box. */
  isPlain?: boolean;

  className?: string;
}

/** A message shown inside a modal. Nothing in it can be clicked or focused. */
export const MessagePreview = ({ message, isPlain = false, className }: MessagePreviewProps) => {
  const channel = useChannel(message.channel_id);
  const guildId = message.guild_id ?? channel?.guild_id;
  const member = useMember(guildId, message.author.id);
  const shown = useMemo(() => ({ guild_id: guildId, member, ...message, reactions: [] }), [message, guildId, member]);
  const resolvers = useRowResolvers(message as ClientMessage, guildId ?? null);

  return (
    <div inert className={clsx(styles.preview, { [styles.card]: !isPlain }, className)}>
      <Message
        message={shown}
        resolvers={resolvers}
        renderMarkdown={renderMessageMarkdown}
        renderEmbedMarkdown={renderEmbedMarkdown}
        shouldDisableInteractiveComponents
      />
    </div>
  );
};
