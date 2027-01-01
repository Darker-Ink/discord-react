import { useRef, useState, type MouseEvent, type Ref } from 'react';
import { intl, t } from '@discord/i18n';
import { Clickable, FocusRing, Tooltip, TrashIcon } from 'discord-mana';
import { usePlaysGifs } from '@/shared/hooks/usePlaysGifs';
import { getRecentAvatarUrl } from '@/features/account/lib/recentAvatars';
import type { RecentAvatar } from '@discord/core';
import styles from './RecentAvatarButton.module.css';

interface RecentAvatarButtonProps {
  userId: string;
  avatar: RecentAvatar;

  /** Its place in the list, from 1. */
  position: number;

  /** The button that selects it. */
  selectRef?: Ref<HTMLElement>;

  onSelect: () => void;
  onRemove: (event: MouseEvent) => void;
}

export const RecentAvatarButton = ({
  userId,
  avatar,
  position,
  selectRef,
  onSelect,
  onRemove,
}: RecentAvatarButtonProps) => {
  const description = avatar.description ?? intl.string(t.USER_SETTINGS_AVATAR);
  const removeRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isPlaying = usePlaysGifs(isHovered);

  return (
    <div className={styles.container}>
      <Clickable
        ref={selectRef}
        className={styles.select}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={intl.formatToPlainString(t.RECENT_AVATAR_BUTTON_ARIA_LABEL, { orderNumber: position, description })}
        onClick={onSelect}
      >
        <img
          className={styles.image}
          src={getRecentAvatarUrl(userId, avatar, { size: 56, isPlaying })}
          alt={description}
        />
      </Clickable>

      <Tooltip text={intl.string(t.REMOVE)} anchorRef={removeRef} asContainer ariaHidden>
        <FocusRing>
          <button
            ref={removeRef}
            type="button"
            className={styles.remove}
            aria-label={intl.formatToPlainString(t.RECENT_AVATARS_DELETE_BUTTON_ARIA_LABEL, {
              orderNumber: position,
              description,
            })}
            onClick={onRemove}
          >
            <TrashIcon className={styles.removeIcon} size="xs" color="currentColor" />
          </button>
        </FocusRing>
      </Tooltip>
    </div>
  );
};
