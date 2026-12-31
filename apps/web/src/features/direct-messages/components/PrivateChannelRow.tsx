import { ChannelType, DIRECT_MESSAGES, isChannelMuted, type Channel } from '@discord-react/core';
import clsx from 'clsx';
import { Clickable, textVariantClassNames, XSmallIcon } from 'discord-mana';
import type { ReactNode, Ref } from 'react';
import { ListRow } from '@/shared/components/ListRow';
import { PrivateChannelMenu } from '@/shared/components/PrivateChannelMenu';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useClosePrivateChannel } from '@/shared/hooks/useClosePrivateChannel';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './PrivateChannelRow.module.css';

interface PrivateChannelRowProps {
  channel: Channel;
  isSelected: boolean;
  height: number;

  /** What screen readers say, without whether it's unread. */
  label: string;

  /** Looks muted, whatever the settings say. */
  isDimmed?: boolean;

  /** Says why it's different, when the close button isn't there. */
  icon?: ReactNode;

  avatar: ReactNode;
  name: ReactNode;

  /** After the name. */
  badge?: ReactNode;

  subText?: ReactNode;
  background?: ReactNode;

  /** The avatar and the names. */
  contentRef?: Ref<HTMLDivElement>;

  onHoverChange?: (isHovered: boolean) => void;
}

/** What rows for one person and for groups have in common. */
export const PrivateChannelRow = ({
  channel,
  isSelected,
  height,
  label,
  isDimmed = false,
  icon,
  avatar,
  name,
  badge,
  subText,
  background,
  contentRef,
  onHoverChange,
}: PrivateChannelRowProps) => {
  // Every message in a DM counts as a mention.
  const isUnread = useClientStore('readStates', ({ readStates }) => (readStates[channel.id]?.mentionCount ?? 0) > 0);
  const isMuted = isChannelMuted(channel, useGuildSettings(DIRECT_MESSAGES)) || isDimmed;
  const close = useClosePrivateChannel(channel);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <PrivateChannelMenu channelId={channel.id} onClose={onClose} />
  ));

  const isActive = isSelected || contextMenu !== null;

  return (
    <>
      <ListRow
        className={clsx(styles.row, isUnread && !isMuted && styles.unread, isMuted && !isActive && styles.muted)}
        href={getChannelPath(null, channel.id)}
        label={isUnread ? `unread, ${label}` : label}
        height={height}
        isSelected={isActive}
        isUnread={isUnread}
        isMuted={isMuted}
        hasQuietUnread={isUnread && isMuted}
        onContextMenu={openContextMenu}
        onHoverChange={onHoverChange}
        background={background}
        trailing={
          <>
            {icon && <div className={styles.icon}>{icon}</div>}

            <Clickable
              className={styles.close}
              aria-label={channel.type === ChannelType.GroupDM ? 'Leave Group' : 'Close DM'}
              onClick={close}
            >
              <XSmallIcon size="xs" color="currentColor" />
            </Clickable>
          </>
        }
      >
        <div ref={contentRef} className={styles.content}>
          <div className={styles.avatar}>{avatar}</div>

          <div className={styles.text}>
            <div className={styles.nameLine}>
              <div className={clsx(styles.name, textVariantClassNames['body-md/medium'])}>{name}</div>
              {badge}
            </div>

            {subText && <div className={styles.subText}>{subText}</div>}
          </div>
        </div>
      </ListRow>

      {contextMenu}
    </>
  );
};
