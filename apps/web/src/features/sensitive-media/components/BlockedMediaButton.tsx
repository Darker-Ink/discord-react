import { CLYDE_ID, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import {
  isAboutBlockedMedia,
  reportBlockedMedia,
  useCanReportBlockedMedia,
} from '@/features/sensitive-media/lib/blockedMedia';
import styles from './BlockedMediaButton.module.css';

const BlockedMediaButton = ({ message }: { message: Message }) => {
  const canReport = useCanReportBlockedMedia(message.id);

  return (
    <div className={styles.action}>
      <Button
        variant="secondary"
        text={intl.string(t.SENDER_BLOCKED_MEDIA_MARK_FALSE_POSITIVE)}
        onClick={() => reportBlockedMedia(message)}
        disabled={!canReport}
      />
    </div>
  );
};

/** Under Clyde's message that Discord didn't let the user send something. */
export const renderBlockedMediaButton = (message: Message) => {
  return message.author.id === CLYDE_ID && isAboutBlockedMedia(message.id) ? (
    <BlockedMediaButton message={message} />
  ) : null;
};
