import { SECOND } from '@discord/core';
import { Text } from 'discord-mana';
import { useNow } from '@/shared/hooks/useNow';
import { formatClock } from '@/shared/lib/formatDuration';
import styles from './ElapsedTime.module.css';

/** How long people have been in a voice channel. `startedAt` is in milliseconds. */
export const ElapsedTime = ({ startedAt }: { startedAt: number }) => (
  <Text className={styles.time} variant="body-xs/normal" color="text-feedback-positive" aria-hidden>
    {formatClock(Math.max(0, Math.floor((useNow() - startedAt) / SECOND)))}
  </Text>
);
