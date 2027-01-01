import type { Message } from '@discord-react/core';
import { isThread } from '@discord-react/core';
import { Anchor, EyeIcon, ShieldIcon, Text } from 'discord-mana';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './AutomodNotice.module.css';

const HELP = helpArticle('4421269296535');

const getDefaultReason = (isEdit: boolean, isInThread: boolean) => {
  if (isEdit) {
    return "This message can't be edited because it contains content blocked by this community. The message may also be viewed by the community owners.";
  }

  return isInThread
    ? 'This thread cannot be sent because it contains content blocked by this community. Please revise your post and try again.'
    : "This message can't be posted because it contains content blocked by this community. The message may also be viewed by the community owners.";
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
      {isEdit && <span className={styles.reverted}> (reverted)</span>}

      <div className={styles.reason}>
        <ShieldIcon size="xs" color="currentColor" className={styles.shield} />

        <Text variant="body-sm/normal" color="interactive-text-default">
          {reason}
        </Text>
      </div>

      <div className={styles.details}>
        <EyeIcon size="xs" color="currentColor" className={styles.eye} />
        Only you can see this • <Anchor onClick={dismiss}>Dismiss message</Anchor>

        <Text tag="span" variant="body-xs/normal" color="interactive-text-default" className={styles.help}>
          • <Anchor href={HELP}>Learn more</Anchor>
        </Text>
      </div>
    </>
  );
};
