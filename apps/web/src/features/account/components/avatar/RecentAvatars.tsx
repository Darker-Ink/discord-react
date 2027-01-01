import { useState, type MouseEvent } from 'react';
import { intl, t } from '@discord-react/intl';
import { AccessibilityAnnouncer, CircleErrorIcon, Heading, HiddenVisually, Text } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { avatarNotRemoved, removeAvatar } from '@/features/account/lib/imageModals';
import { MAX_RECENT_AVATARS, downloadRecentAvatar } from '@/features/account/lib/recentAvatars';
import { client } from '@/shared/lib/client';
import type { RecentAvatar } from '@discord-react/core';
import { RecentAvatarButton } from './RecentAvatarButton';
import styles from './RecentAvatars.module.css';

interface RecentAvatarsProps {
  userId: string;
  avatars: RecentAvatar[];
  onSelect: (file: File) => void;
}

export const RecentAvatars = ({ userId, avatars, onSelect }: RecentAvatarsProps) => {
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  const shown = avatars.filter(({ id }) => !removedIds.includes(id));
  const emptyCount = Math.max(MAX_RECENT_AVATARS - shown.length, 0);

  const select = async (avatar: RecentAvatar) => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      onSelect(await downloadRecentAvatar(userId, avatar));
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setIsLoading(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await client.account.removeRecentAvatar(id);
      setRemovedIds((ids) => [...ids, id]);
      AccessibilityAnnouncer.announce(intl.string(t.RECENT_AVATARS_DELETE_A11Y_ANNOUNCEMENT));
    } catch {
      void avatarNotRemoved.open();
    }
  };

  /** Holding shift skips the question. */
  const askToRemove = (event: MouseEvent, avatar: RecentAvatar) => {
    if (event.shiftKey) {
      void remove(avatar.id);
    } else {
      void removeAvatar.open({ userId, avatar, onRemove: () => remove(avatar.id) });
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <Heading variant="body-md/medium">{intl.string(t.RECENT_AVATARS)}</Heading>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.format(t.RECENT_AVATARS_DESCRIPTION, { recentAvatarsLimit: MAX_RECENT_AVATARS })}
        </Text>
      </div>

      <div className={styles.slots}>
        {shown.length > 0 && (
          <ul className={styles.avatars} aria-label={intl.string(t.RECENT_AVATARS_LIST_ARIA_LABEL)}>
            {shown.map((avatar, index) => (
              <li key={avatar.id}>
                <RecentAvatarButton
                  userId={userId}
                  avatar={avatar}
                  position={index + 1}
                  description={avatar.description ?? avatar.storage_hash.slice(0, 6).toUpperCase()}
                  onSelect={() => void select(avatar)}
                  onRemove={(event) => askToRemove(event, avatar)}
                />
              </li>
            ))}
          </ul>
        )}

        {emptyCount > 0 && (
          <div className={styles.emptySlots}>
            <HiddenVisually>
              {shown.length === 0 && `${intl.string(t.RECENT_AVATARS_EMPTY_A11Y_HINT)} `}
              {intl.format(t.RECENT_AVATARS_REMAINING_A11Y_HINT, { numberOfEmptyAvatarSlots: emptyCount })}
            </HiddenVisually>

            {[...Array(emptyCount).keys()].map((index) => (
              <div key={index} className={styles.empty} aria-hidden />
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className={styles.error} role="alert">
          <CircleErrorIcon size="xs" color="var(--text-feedback-critical)" />

          <Text variant="body-xs/normal" color="text-feedback-critical">
            {error}
          </Text>
        </div>
      )}
    </section>
  );
};
