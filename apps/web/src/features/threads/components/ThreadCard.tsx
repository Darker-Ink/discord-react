import type { Channel } from '@discord-react/core';
import { Clickable, Heading } from 'discord-mana';
import { ThreadMenu } from '@/features/channel-list';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './ThreadCard.module.css';
import { ThreadActivity } from './ThreadActivity';

interface ThreadCardProps {
  threadId: string;

  /** With shift it opens next to the channel. */
  onOpen: (thread: Channel, isInPanel: boolean) => void;
}

export const ThreadCard = ({ threadId, onOpen }: ThreadCardProps) => {
  const thread = useChannel(threadId);

  const { openContextMenu, contextMenu } = useContextMenu((props) => {
    return thread && <ThreadMenu {...props} thread={thread} />;
  });

  if (!thread) {
    return null;
  }

  return (
    <>
      <Clickable
        className={styles.card}
        onClick={({ shiftKey }) => onOpen(thread, shiftKey)}
        onContextMenu={openContextMenu}
      >
        <Heading variant="heading-sm/semibold" color="text-default" lineClamp={1}>
          {thread.name}
        </Heading>

        <ThreadActivity thread={thread} />
      </Clickable>

      {contextMenu}
    </>
  );
};
