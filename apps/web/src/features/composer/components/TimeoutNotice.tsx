import { intl, t } from '@discord-react/intl';
import { ClockWarningIcon, Text } from 'discord-mana';
import { formatCountdown } from '@/features/composer/lib/formatDuration';
import { TIMEOUT_ARTICLE } from '@/features/moderation/lib/timeoutDurations';
import { useNow } from '@/shared/hooks/useNow';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './TimeoutNotice.module.css';

export const TimeoutNotice = ({ end }: { end: number }) => {
  const now = useNow(end);
  const remaining = Math.max(0, Math.ceil((end - now) / 1000));

  return (
    <div className={styles.notice}>
      <ClockWarningIcon size="md" color="currentColor" className={styles.icon} />

      <div className={styles.text}>
        <Text variant="body-md/semibold" color="text-strong">
          {intl.string(t.GUILD_COMMUNICATION_DISABLED_NOTICE_HEADER)}
        </Text>

        <Text variant="body-sm/normal" color="text-default">
          {intl.format(t.GUILD_COMMUNICATION_DISABLED_CHAT_NOTICE_DESCRIPTION, { link: helpArticle(TIMEOUT_ARTICLE) })}
        </Text>
      </div>

      <Text variant="body-sm/semibold" tabularNumbers>
        {formatCountdown(remaining)}
      </Text>
    </div>
  );
};
