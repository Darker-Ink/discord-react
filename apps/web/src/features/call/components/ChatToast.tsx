import { isMentioned, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, getReplyPreview, renderMessageMarkdown, useMessageI18n, type APIMessage } from 'discord-mana';
import { useIsUnwanted } from '@/features/call/hooks/useIsUnwanted';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useMember } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './ChatToast.module.css';

const AVATAR_SIZE = 32;

interface ChatToastProps {
  message: Message;
  onClick: () => void;
}

/** One line of a message, with the avatar of who wrote it. */
export const ChatToast = ({ message, onClick }: ChatToastProps) => {
  const { id, content, author, channel_id: channelId } = message;
  const messageI18n = useMessageI18n();
  const guildId = useChannel(channelId)?.guild_id;
  const userId = useClientStore('ownVoice', (voice) => voice.userId) ?? '';
  const member = useMember(guildId, userId);

  const { isBlocked, isIgnored } = useIsUnwanted(author.id);
  const hiddenText = isBlocked ? t.REPLY_QUOTE_MESSAGE_BLOCKED : isIgnored ? t.REPLY_QUOTE_MESSAGE_IGNORED : null;

  const markdown = content && renderMessageMarkdown(content, { kind: 'reply-preview', messageId: id, channelId });

  const { placeholder, rendered, trailingIcon } = getReplyPreview(message as APIMessage, markdown, messageI18n, {
    content: styles.text,
    trailingIcon: styles.icon,
  });

  return (
    <Clickable
      className={styles.toast}
      onClick={(event) => {
        // Links in it still work.
        if (!(event.target as Element).closest('a')) {
          onClick();
        }
      }}
    >
      <div className={clsx(styles.bubble, isMentioned(message, { userId, member }) && styles.mentioned)}>
        {hiddenText ? <span>{intl.string(hiddenText)}</span> : (rendered ?? <span>{placeholder}</span>)}
        {!hiddenText && trailingIcon}
      </div>

      <img className={styles.avatar} src={getAvatarURL(author, guildId, { size: AVATAR_SIZE })} alt="" />
    </Clickable>
  );
};
