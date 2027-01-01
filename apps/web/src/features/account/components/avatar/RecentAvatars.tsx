import { useEffect, useState } from 'react';
import { intl, t } from '@discord/i18n';
import { CircleErrorIcon, Heading, Spinner, Text } from 'discord-mana';
import { useStore } from 'zustand';
import { loadRecentAvatars, recentAvatarsStore } from '@/features/account/lib/recentAvatarsStore';
import { MaxCount } from '@discord/core';
import { RecentAvatarSlots } from './RecentAvatarSlots';
import styles from './RecentAvatars.module.css';

interface RecentAvatarsProps {
  onSelect: (file: File) => void;
}

export const RecentAvatars = ({ onSelect }: RecentAvatarsProps) => {
  const { avatars, isLoading, error: loadError } = useStore(recentAvatarsStore);
  const [downloadError, setDownloadError] = useState<string>();
  const error = downloadError ?? loadError;

  useEffect(() => void loadRecentAvatars(), []);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <Heading variant="body-md/medium">{intl.string(t.RECENT_AVATARS)}</Heading>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.format(t.RECENT_AVATARS_DESCRIPTION, { recentAvatarsLimit: MaxCount.RecentAvatars })}
        </Text>
      </div>

      {isLoading ? (
        <Spinner className={styles.spinner} />
      ) : (
        <RecentAvatarSlots avatars={avatars} onSelect={onSelect} onError={setDownloadError} />
      )}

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
