import { ClockWarningIcon, Text } from 'discord-mana';
import { formatCountdown } from '@/features/composer/lib/formatDuration';
import { useNow } from '@/shared/hooks/useNow';
import styles from './TimeoutNotice.module.css';

export const TimeoutNotice = ({ end }: { end: number }) => {
  const now = useNow(end);
  const remaining = Math.max(0, Math.ceil((end - now) / 1000));

  return (
    <div className={styles.notice}>
      <ClockWarningIcon size="md" color="currentColor" className={styles.icon} />

      <div className={styles.text}>
        <Text variant="body-md/semibold" color="text-strong">
          Timed out
        </Text>

        <Text variant="body-sm/normal" color="text-default">
          You can not chat, reply, react or join voice channels during time-out.
        </Text>
      </div>

      <Text variant="body-sm/semibold" tabularNumbers>
        {formatCountdown(remaining)}
      </Text>
    </div>
  );
};
