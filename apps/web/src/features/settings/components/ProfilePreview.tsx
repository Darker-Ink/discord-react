import { Card, Message, renderMessageMarkdown } from 'discord-mana';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { PREVIEW_MESSAGE } from '@/features/settings/lib/previewMessage';
import styles from './ProfilePreview.module.css';

/** A sample message that follows the settings, to show what they do. */
export const ProfilePreview = () => {
  const author = useVisibleUser(PREVIEW_MESSAGE.author);

  return (
    <Card className={styles.preview}>
      <Message message={{ ...PREVIEW_MESSAGE, author }} renderMarkdown={renderMessageMarkdown} />
    </Card>
  );
};
