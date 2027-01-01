import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getReplyPreview, renderMessageMarkdown, useMessageI18n, type APIMessage } from 'discord-mana';
import { useIsUnwanted } from '@/shared/hooks/useIsUnwanted';

interface MessageLineProps {
  message: Message;

  /** For its text. It has to cut it off itself. */
  className: string;

  /** For the icon of an attachment or sticker. */
  iconClassName: string;
}

/** What a message says in one line, or what's in it when it has no text. */
export const MessageLine = ({ message, className, iconClassName }: MessageLineProps) => {
  const { id, content, author, channel_id: channelId } = message;
  const messageI18n = useMessageI18n();
  const { isBlocked, isIgnored } = useIsUnwanted(author.id);

  if (isBlocked || isIgnored) {
    return <span>{intl.string(isBlocked ? t.REPLY_QUOTE_MESSAGE_BLOCKED : t.REPLY_QUOTE_MESSAGE_IGNORED)}</span>;
  }

  const markdown = content && renderMessageMarkdown(content, { kind: 'reply-preview', messageId: id, channelId });

  // Both have Discord's types, only not the same version of them.
  const { placeholder, rendered, trailingIcon } = getReplyPreview(message as APIMessage, markdown, messageI18n, {
    content: className,
    trailingIcon: iconClassName,
  });

  return (
    <>
      {rendered ?? <span>{placeholder}</span>}
      {trailingIcon}
    </>
  );
};
