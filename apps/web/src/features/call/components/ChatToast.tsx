import { isMentioned, type Message } from '@discord/core';
import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import { MessageLine } from '@/shared/components/MessageLine';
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
  const { author, channel_id: channelId } = message;
  const guildId = useChannel(channelId)?.guild_id;
  const userId = useClientStore('ownVoice', (voice) => voice.userId) ?? '';
  const member = useMember(guildId, userId);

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
        <MessageLine message={message} className={styles.text} iconClassName={styles.icon} />
      </div>

      <img className={styles.avatar} src={getAvatarURL(author, guildId, { size: AVATAR_SIZE })} alt="" />
    </Clickable>
  );
};
