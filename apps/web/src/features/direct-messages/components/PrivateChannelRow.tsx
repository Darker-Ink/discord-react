import { ChannelType, DIRECT_MESSAGES, isChannelMuted, isFavorited, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, PinIcon, textVariantClassNames, XSmallIcon } from 'discord-mana';
import type { ReactNode, Ref } from 'react';
import { ListRow } from '@/shared/components/ListRow';
import type { RowState } from '@/features/direct-messages/lib/rowLabels';
import { useCallLabel } from '@/features/direct-calls';
import { leaveConversation } from '@/features/dms';
import { PrivateChannelMenu } from '@/features/user-menu';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './PrivateChannelRow.module.css';

interface PrivateChannelRowProps {
  channel: Channel;
  isSelected: boolean;
  height: number;

  /** What screen readers say. */
  getLabel: (state: RowState) => string;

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
  getLabel,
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
  const isUnread = useClientStore(
    'readStates',
    ({ readStates }) => (readStates.get(channel.id)?.mentionCount ?? 0) > 0,
  );

  const settings = useGuildSettings(DIRECT_MESSAGES);
  const isChannelItselfMuted = isChannelMuted(channel, settings);
  const isMuted = isChannelItselfMuted || isDimmed;
  const callLabel = useCallLabel(channel.id);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <PrivateChannelMenu channelId={channel.id} onClose={onClose} />
  ));

  const shownIcon = icon || (isFavorited(channel.id, settings) && <PinIcon size="xs" color="currentColor" />);
  const isActive = isSelected || contextMenu !== null;

  return (
    <>
      <ListRow
        id={channel.id}
        className={clsx(styles.row, isUnread && !isMuted && styles.unread, isMuted && !isActive && styles.muted)}
        href={getChannelPath(null, channel.id)}
        label={getLabel({ isUnread, isMuted: isChannelItselfMuted, callLabel })}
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
            {shownIcon && <div className={styles.icon}>{shownIcon}</div>}

            <Clickable
              className={styles.close}
              aria-label={intl.string(channel.type === ChannelType.GroupDM ? t.LEAVE_GROUP_DM : t.CLOSE_DM)}
              onClick={() => void leaveConversation(channel)}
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
