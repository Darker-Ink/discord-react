import type { Channel, User } from '@discord-react/core';
import clsx from 'clsx';
import { Clickable, useListItem } from 'discord-mana';
import { useState } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { UserMenu } from '@/features/user-menu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useChannel, useUser } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import { getDisplayName } from '@/shared/lib/names';
import { RequestActions } from './RequestActions';
import { RequestAuthor } from './RequestAuthor';
import styles from './MessageRequestRow.module.css';
import { SpamActions } from './SpamActions';

interface RowOptions {
  isSpam: boolean;
  isFirst: boolean;
  isOpen: boolean;

  /** There's no other one, so its conversation opens once it's accepted. */
  isOnly: boolean;

  onOpen: () => void;
  onAnswer: () => void;
}

interface MessageRequestRowProps extends RowOptions {
  channelId: string;
}

interface LoadedRowProps extends RowOptions {
  channel: Channel;
  user: User;
}

const LoadedRow = ({ channel, user, isSpam, isFirst, isOpen, isOnly, onOpen, onAnswer }: LoadedRowProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const itemProps = useListItem(channel.id);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={null} />
  ));

  const isActive = contextMenu !== null;
  const Actions = isSpam ? SpamActions : RequestActions;

  const handleAccept = () => {
    onAnswer();

    if (isOnly) {
      navigate(getChannelPath(null, channel.id));
    }
  };

  return (
    <>
      <div
        className={clsx(styles.row, isFirst && styles.first, isActive && styles.active, isOpen && styles.open)}
        role={itemProps.role}
        onContextMenu={openContextMenu}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Clickable
          {...itemProps}
          role="button"
          className={styles.button}
          aria-label={getDisplayName(user)}
          aria-pressed={isOpen}
          onClick={onOpen}
        />

        <RequestAuthor channel={channel} user={user} isHighlighted={isHovered || isActive} />
        <Actions channel={channel} user={user} onAccept={handleAccept} onIgnore={onAnswer} />
      </div>

      {contextMenu}
    </>
  );
};

/** Someone who wrote to the user, with what they wrote while the mouse is on it. */
export const MessageRequestRow = ({ channelId, ...options }: MessageRequestRowProps) => {
  const channel = useChannel(channelId);
  const user = useUser(channel?.recipient_ids?.[0]);

  return channel && user ? <LoadedRow {...options} channel={channel} user={user} /> : null;
};
