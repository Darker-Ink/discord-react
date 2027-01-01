import type { Channel, Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import {
  AtIcon,
  CircleXIcon,
  Clickable,
  createResolver,
  getMessageAuthor,
  Text,
  Tooltip,
  type MessageAuthor,
} from 'discord-mana';
import { Link } from 'wouter';
import { startReply, stopReply } from '@/features/composer/lib/composerStore';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './ReplyBar.module.css';

interface ReplyBarProps {
  channel: Channel;
  message: Message;

  /** Whether the author gets pinged. */
  mention: boolean;
}

interface MentionToggleProps {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

const MentionToggle = ({ isOn, onChange }: MentionToggleProps) => (
  <Tooltip text={intl.string(isOn ? t.REPLY_MENTION_ON_TOOLTIP : t.REPLY_MENTION_OFF_TOOLTIP)}>
    <Clickable
      role="switch"
      aria-checked={isOn}
      aria-label={intl.string(t.MENTION)}
      className={styles.mention}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onChange(!isOn)}
    >
      <AtIcon size="custom" width={16} height={16} color="currentColor" />

      <Text variant="body-sm/semibold" color="currentColor">
        {intl.string(isOn ? t.REPLY_MENTION_ON : t.REPLY_MENTION_OFF)}
      </Text>
    </Clickable>
  </Tooltip>
);

const AuthorName = ({ nick, colorString }: MessageAuthor) => (
  <span className={styles.name} style={{ color: colorString ?? undefined }}>
    {nick}
  </span>
);

/** What the next message replies to, attached to the input. */
export const ReplyBar = ({ channel, message, mention }: ReplyBarProps) => {
  const { id, guild_id: guildId } = channel;
  const resolver = createResolver(useResolvers(guildId), null);
  const author = getMessageAuthor(message.author, resolver);

  return (
    <div className={styles.bar}>
      <Link href={getChannelPath(guildId, id, message.id)} className={styles.target}>
        <Text variant="body-sm/normal" color="text-default" lineClamp={1}>
          {intl.format(t.REPLYING_TO, { userHook: (_text, key) => <AuthorName key={key} {...author} /> })}
        </Text>
      </Link>

      {guildId && (
        <>
          <MentionToggle isOn={mention} onChange={(isOn) => startReply(id, { messageId: message.id, mention: isOn })} />
          <div className={styles.separator} aria-hidden />
        </>
      )}

      <Clickable className={styles.close} aria-label={intl.string(t.CANCEL_REPLYING_TO)} onClick={() => stopReply(id)}>
        <CircleXIcon size="custom" width={16} height={16} color="currentColor" />
      </Clickable>
    </div>
  );
};
