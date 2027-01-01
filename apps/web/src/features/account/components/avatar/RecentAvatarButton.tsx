import { useState, type MouseEvent } from 'react';
import { Clickable, Tooltip, TrashIcon } from 'discord-mana';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import type { RecentAvatar } from '@discord-react/core';
import styles from './RecentAvatarButton.module.css';

interface RecentAvatarButtonProps {
  userId: string;
  avatar: RecentAvatar;

  /** Goes after "Select" and "Remove". */
  label: string;

  onSelect: () => void;
  onRemove: (event: MouseEvent) => void;
}

export const RecentAvatarButton = ({ userId, avatar, label, onSelect, onRemove }: RecentAvatarButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className={styles.container} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <Clickable className={styles.select} aria-label={`Select ${label}`} onClick={onSelect}>
        <img
          className={styles.image}
          src={getRecentAvatarUrl(userId, avatar, { size: 128, isPlaying: isHovered })}
          alt=""
        />
      </Clickable>

      <Tooltip text="Remove">
        <Clickable className={styles.remove} aria-label={`Remove ${label}`} onClick={onRemove}>
          <TrashIcon size="xs" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};
