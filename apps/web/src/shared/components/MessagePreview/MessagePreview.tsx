import type { Message as ClientMessage } from '@discord-react/core';
import clsx from 'clsx';
import { Message, renderEmbedMarkdown, renderMessageMarkdown, type APIMessage } from 'discord-mana';
import { useMemo } from 'react';
import { useRowResolvers } from '@/shared/hooks/useRowResolvers';
import styles from './MessagePreview.module.css';

export interface MessagePreviewProps {
  message: APIMessage;
  className?: string;
}

/** A message shown inside a modal. Nothing in it can be clicked or focused. */
export const MessagePreview = ({ message, className }: MessagePreviewProps) => {
  const shown = useMemo(() => ({ ...message, reactions: [] }), [message]);
  const resolvers = useRowResolvers(message as ClientMessage, message.guild_id ?? null);

  return (
    <div inert className={clsx(styles.preview, className)}>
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
