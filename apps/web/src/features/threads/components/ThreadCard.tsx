import type { Channel } from '@discord/core';
import { Clickable, Heading, Text } from 'discord-mana';
import { ThreadMenu } from '@/features/channel-list';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannel } from '@/shared/hooks/useEntities';
import { getChannelLabel } from '@/shared/lib/channels';
import styles from './ThreadCard.module.css';
import { ThreadActivity } from './ThreadActivity';
import { ThreadMembers } from './ThreadMembers';

interface ThreadCardProps {
  threadId: string;

  /** For lists with the threads of more than one channel. */
  showsChannel?: boolean;

  /** With shift it opens next to the channel. */
  onOpen: (thread: Channel, isInPanel: boolean) => void;
}

export const ThreadCard = ({ threadId, showsChannel = false, onOpen }: ThreadCardProps) => {
  const thread = useChannel(threadId);
  const channel = useChannel(thread?.parent_id);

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
        <div className={styles.details}>
          <Heading className={styles.title} variant="heading-sm/semibold" color="text-default">
            <span className={styles.name}>{thread.name}</span>

            {showsChannel && channel && (
              <Text tag="span" className={styles.channel} variant="body-sm/medium" color="text-muted">
                {getChannelLabel(channel)}
              </Text>
            )}
          </Heading>

          <ThreadActivity thread={thread} />
        </div>

        <ThreadMembers thread={thread} />
      </Clickable>

      {contextMenu}
    </>
  );
};
