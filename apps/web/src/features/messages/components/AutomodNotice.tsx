import type { Message } from '@discord-react/core';
import { isThread } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { EyeIcon, ShieldIcon, Text } from 'discord-mana';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './AutomodNotice.module.css';

const HELP_ARTICLE = '4421269296535';

const getDefaultReason = (isEdit: boolean, isInThread: boolean) => {
  if (isEdit) {
    return intl.string(t.GUILD_AUTOMOD_BLOCKED_MESSAGE_EDIT_NOTICE);
  }

  return intl.string(isInThread ? t.THREAD_AUTOMOD_ERROR : t.GUILD_AUTOMOD_BLOCKED_MESSAGE_SEND_NOTICE);
};

/** Under a message or an edit that AutoMod didn't let through. */
export const AutomodNotice = ({ message }: { message: Message }) => {
  const channel = useChannel(message.channel_id);
  const { blockedByAutomod: blocked } = message;

  if (!blocked) {
    return null;
  }

  const { isEdit, reason = getDefaultReason(isEdit, channel !== undefined && isThread(channel)) } = blocked;
  const dismiss = () => (isEdit ? client.messages.dismissBlocked(message) : client.messages.discard(message));

  return (
    <>
      {isEdit && (
        <span className={styles.reverted}> ({intl.string(t.GUILD_AUTOMOD_BLOCKED_MESSAGE_EDIT_POSTFIX)})</span>
      )}

      <div className={styles.reason}>
        <ShieldIcon size="xs" color="currentColor" className={styles.shield} />

        <Text variant="body-sm/normal" color="interactive-text-default">
          {reason}
        </Text>
      </div>

      <div className={styles.details}>
        <EyeIcon size="xs" color="currentColor" className={styles.eye} />
        {intl.format(t.ONLY_YOU_CAN_SEE_AND_DELETE_THESE, { count: 1, countMessages: 1, handleDelete: dismiss })}

        <Text tag="span" variant="body-xs/normal" color="interactive-text-default" className={styles.help}>
          {intl.format(t.GUILD_AUTOMOD_BLOCKED_MESSAGE_LEARN_MORE, { helpUrl: helpArticle(HELP_ARTICLE) })}
        </Text>
      </div>
    </>
  );
};
