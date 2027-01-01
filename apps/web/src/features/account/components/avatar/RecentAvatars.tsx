import { useState, type MouseEvent } from 'react';
import { Heading, HiddenVisually, Text } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { removeAvatar } from '@/features/account/lib/imageModals';
import { MAX_RECENT_AVATARS, downloadRecentAvatar } from '@/features/account/lib/recentAvatars';
import { client } from '@/shared/lib/client';
import type { RecentAvatar } from '@discord-react/core';
import { RecentAvatarButton } from './RecentAvatarButton';
import styles from './RecentAvatars.module.css';

interface RecentAvatarsProps {
  userId: string;
  avatars: RecentAvatar[];
  onSelect: (file: File) => void;
  onError: (message: string) => void;
}

export const RecentAvatars = ({ userId, avatars, onSelect, onError }: RecentAvatarsProps) => {
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const shown = avatars.filter(({ id }) => !removedIds.includes(id));
  const emptyCount = Math.max(MAX_RECENT_AVATARS - shown.length, 0);

  const select = async (avatar: RecentAvatar) => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    try {
      onSelect(await downloadRecentAvatar(userId, avatar));
    } catch (error) {
      onError(errorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const remove = async (id: string) => {
    await client.account.removeRecentAvatar(id);
    setRemovedIds((ids) => [...ids, id]);
  };

  /** Holding shift skips the question. */
  const askToRemove = async (event: MouseEvent, avatar: RecentAvatar) => {
    if (!event.shiftKey) {
      await removeAvatar.open({ userId, avatar, onRemove: () => remove(avatar.id) });

      return;
    }

    try {
      await remove(avatar.id);
    } catch {
      onError('Removing the avatar failed. Please try again later.');
    }
  };

  return (
    <section>
      <Heading variant="body-md/medium">Recent Avatars</Heading>

      <Text className={styles.description} variant="body-sm/normal" color="text-muted">
        Access your {MAX_RECENT_AVATARS} most recent avatar uploads.
      </Text>

      <ul className={styles.avatars} aria-label="Your recent avatars">
        {shown.map((avatar, index) => (
          <li key={avatar.id}>
            <RecentAvatarButton
              userId={userId}
              avatar={avatar}
              label={`avatar ${index + 1}: ${avatar.description ?? 'Avatar'}`}
              onSelect={() => void select(avatar)}
              onRemove={(event) => void askToRemove(event, avatar)}
            />
          </li>
        ))}

        {[...Array(emptyCount).keys()].map((index) => (
          <li key={index} className={styles.empty} aria-hidden />
        ))}
      </ul>

      <HiddenVisually>You have room for {emptyCount} more avatars.</HiddenVisually>
    </section>
  );
};
