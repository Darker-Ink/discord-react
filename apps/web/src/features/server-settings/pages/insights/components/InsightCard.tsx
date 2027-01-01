import type { InsightValue } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { clsx } from 'clsx';
import { CircleInformationIcon, Text, Tooltip } from 'discord-mana';
import styles from './InsightCard.module.css';

interface InsightCardProps {
  title: PlainMessage;

  /** What's counted. */
  hint?: PlainMessage;

  insight: InsightValue;
  isPercentage?: boolean;
}

const formatNumber = (value: number) => intl.data.formatNumber(value, { maximumFractionDigits: 1 });

const getSubtext = ({ value, change }: InsightValue) => {
  if (change !== null) {
    return intl.formatToPlainString(t.PERCENTAGE_SINCE_LAST_WEEK, { percentage: formatNumber(Math.abs(change)) });
  }

  return intl.string(value === null ? t.NOT_AVAILABLE : t.GUILD_ANALYTICS_METRICS_LAST_WEEK);
};

/** One number of the last week, and how it changed. */
export const InsightCard = ({ title, hint, insight, isPercentage }: InsightCardProps) => {
  const { value, change } = insight;

  return (
    <div className={styles.card}>
      <Text variant="body-md/medium" color="none" className={styles.title}>
        {intl.string(title)}

        {hint && (
          <Tooltip text={intl.string(hint)} position="top">
            <div className={styles.hint} role="img" aria-label={intl.string(hint)}>
              <CircleInformationIcon size="xs" color="currentColor" />
            </div>
          </Tooltip>
        )}
      </Text>

      <Text variant="body-lg/semibold" color="none" className={value === null ? styles.missing : styles.number}>
        {value === null ? intl.string(t.NOT_AVAILABLE) : `${formatNumber(value)}${isPercentage ? '%' : ''}`}
      </Text>

      <div className={styles.change}>
        {change !== null && change !== 0 && (
          <svg
            className={clsx(styles.arrow, change > 0 ? styles.up : styles.down)}
            role="img"
            aria-label={intl.string(change > 0 ? t.TRENDING_ARROW_UP : t.TRENDING_ARROW_DOWN)}
            width={14}
            height={12}
            viewBox="0 0 14 12"
          >
            <path fill="currentColor" d="M7 0l6.93 12H.07z" />
          </svg>
        )}

        <Text variant="body-xs/normal">{getSubtext(insight)}</Text>
      </div>
    </div>
  );
};
