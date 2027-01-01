import { Card, Message, renderMessageMarkdown } from 'discord-mana';
import { useState } from 'react';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { createPreviewMessage } from '@/features/settings/lib/previewMessage';
import styles from './ProfilePreview.module.css';

export const ProfilePreview = () => {
  const [message] = useState(createPreviewMessage);
  const author = useVisibleUser(message.author);

  return (
    <Card className={styles.preview}>
      <Message message={{ ...message, author }} renderMarkdown={renderMessageMarkdown} />
    </Card>
  );
};
