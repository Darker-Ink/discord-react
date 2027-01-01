import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer, HiddenVisually } from 'discord-mana';
import { avatarNotRemoved, removeAvatar } from '@/features/account/lib/imageModals';
import { downloadRecentAvatar } from '@/features/account/lib/recentAvatars';
import { removeRecentAvatar } from '@/features/account/lib/recentAvatarsStore';
import { MaxCount, type RecentAvatar } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { EmptyAvatar } from './EmptyAvatar';
import { RecentAvatarButton } from './RecentAvatarButton';
import styles from './RecentAvatarSlots.module.css';

interface RecentAvatarSlotsProps {
  avatars: RecentAvatar[];
  onSelect: (file: File) => void;

  /** Undefined when it's tried again. */
  onError: (message?: string) => void;
}

export const RecentAvatarSlots = ({ avatars, onSelect, onError }: RecentAvatarSlotsProps) => {
  const userId = useClientStore('currentUser', ({ user }) => user?.id ?? '');
  const isDownloading = useRef(false);

  const buttonRefs = useRef(new Map<string, HTMLElement>());
  const emptyRef = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<HTMLElement>(null);
  const shownCount = useRef(avatars.length);
  const [isAsking, setIsAsking] = useState(false);

  const emptyCount = Math.max(MaxCount.RecentAvatars - avatars.length, 0);

  // The avatar that had the focus is gone, so the one next to it gets it.
  useEffect(() => {
    if (isAsking) {
      return;
    }

    if (avatars.length < shownCount.current) {
      requestAnimationFrame(() => nextFocus.current?.focus());
    }

    shownCount.current = avatars.length;
  }, [avatars.length, isAsking]);

  const select = async (avatar: RecentAvatar) => {
    if (isDownloading.current) {
      return;
    }

    isDownloading.current = true;
    onError(undefined);

    try {
      onSelect(await downloadRecentAvatar(userId, avatar));
    } catch {
      onError(intl.string(t.FILE_PICKER_ERROR_DESCRIPTION));
    } finally {
      isDownloading.current = false;
    }
  };

  const remove = async (avatarId: string) => {
    try {
      await removeRecentAvatar(avatarId);
      AccessibilityAnnouncer.announce(intl.string(t.RECENT_AVATARS_DELETE_A11Y_ANNOUNCEMENT));
    } catch {
      void avatarNotRemoved.open();
    }
  };

  /** Holding shift skips the question. */
  const askToRemove = (event: MouseEvent, avatar: RecentAvatar, index: number) => {
    const neighbor = avatars[index + 1] ?? avatars[index - 1];

    nextFocus.current = neighbor ? (buttonRefs.current.get(neighbor.id) ?? null) : emptyRef.current;

    if (event.shiftKey) {
      void remove(avatar.id);

      return;
    }

    setIsAsking(true);

    void removeAvatar.open({
      userId,
      avatar,
      onRemove: () => remove(avatar.id),
      onClosed: () => setIsAsking(false),
    });
  };

  return (
    <div className={styles.slots}>
      {avatars.length > 0 && (
        <ul className={styles.avatars} aria-label={intl.string(t.RECENT_AVATARS_LIST_ARIA_LABEL)}>
          {avatars.map((avatar, index) => (
            <li key={avatar.id}>
              <RecentAvatarButton
                userId={userId}
                avatar={avatar}
                position={index + 1}
                selectRef={(element) => {
                  if (element) {
                    buttonRefs.current.set(avatar.id, element);
                  }
                }}
                onSelect={() => void select(avatar)}
                onRemove={(event) => askToRemove(event, avatar, index)}
              />
            </li>
          ))}
        </ul>
      )}

      {emptyCount > 0 && (
        <div ref={emptyRef} className={styles.empty} tabIndex={-1}>
          <HiddenVisually>
            {avatars.length === 0 && `${intl.string(t.RECENT_AVATARS_EMPTY_A11Y_HINT)} `}
            {intl.format(t.RECENT_AVATARS_REMAINING_A11Y_HINT, { numberOfEmptyAvatarSlots: emptyCount })}
          </HiddenVisually>

          {Array.from({ length: emptyCount }, (_, index) => (
            <EmptyAvatar key={index} />
          ))}
        </div>
      )}
    </div>
  );
};
