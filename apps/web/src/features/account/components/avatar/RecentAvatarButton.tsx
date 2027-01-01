import { useState, type MouseEvent } from 'react';
import { intl, t } from '@discord/i18n';
import { Clickable, Tooltip, TrashIcon } from 'discord-mana';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import type { RecentAvatar } from '@discord/core';
import styles from './RecentAvatarButton.module.css';

interface RecentAvatarButtonProps {
  userId: string;
  avatar: RecentAvatar;

  /** Its place in the list, from 1. */
  position: number;

  /** What a screen reader calls it. */
  description: string;

  onSelect: () => void;
  onRemove: (event: MouseEvent) => void;
}

export const RecentAvatarButton = ({
  userId,
  avatar,
  position,
  description,
  onSelect,
  onRemove,
}: RecentAvatarButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className={styles.container} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <Clickable
        className={styles.select}
        aria-label={intl.formatToPlainString(t.RECENT_AVATAR_BUTTON_ARIA_LABEL, { orderNumber: position, description })}
        onClick={onSelect}
      >
        <img
          className={styles.image}
          src={getRecentAvatarUrl(userId, avatar, { size: 128, isPlaying: isHovered })}
          alt={avatar.description ?? intl.string(t.USER_SETTINGS_AVATAR)}
        />
      </Clickable>

      <Tooltip text={intl.string(t.REMOVE)}>
        <Clickable
          className={styles.remove}
          aria-label={intl.formatToPlainString(t.RECENT_AVATARS_DELETE_BUTTON_ARIA_LABEL, {
            orderNumber: position,
            description,
          })}
          onClick={onRemove}
        >
          <TrashIcon className={styles.removeIcon} size="xs" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};
