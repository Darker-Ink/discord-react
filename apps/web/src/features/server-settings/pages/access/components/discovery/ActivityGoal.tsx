import { intl, t, type PlainMessage } from '@discord/i18n';
import clsx from 'clsx';
import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ActivityGoal.module.css';

/** In percent of what's needed. */
const LOW = 33;

interface ActivityGoalProps {
  title: PlainMessage;
  description: ReactNode;

  /** Of `value`. */
  label: PlainMessage;

  value: number;
  needed: number;
  isPercent?: boolean;
  scoreId: string;
}

/** How far the server is from something that Server Discovery asks for. */
export const ActivityGoal = ({
  title,
  description,
  label,
  value,
  needed,
  isPercent = false,
  scoreId,
}: ActivityGoalProps) => {
  const progress = Math.floor((value / needed) * 100);
  const isLow = progress < LOW;
  const format = (count: number) => intl.formatToPlainString(t.NUMBERS_ONLY, { count }) + (isPercent ? '%' : '');

  return (
    <div className={clsx(styles.goal, isLow && styles.low)}>
      <Heading className={styles.title} variant="heading-sm/semibold">
        {intl.string(title)}
      </Heading>

      <Text variant="body-sm/normal">{description}</Text>

      <div className={styles.track}>
        <div className={styles.bar} style={{ width: `${Math.min(progress, 100)}%` }} />
      </div>

      <div className={styles.numbers}>
        <div>
          <Text variant="body-md/semibold" color={isLow ? 'text-feedback-critical' : 'text-feedback-warning'}>
            {format(value)}
          </Text>

          <Text variant="body-xs/normal" color="text-default" aria-describedby={scoreId}>
            {intl.string(label)}
            <sup aria-hidden>1</sup>
          </Text>
        </div>

        <div className={styles.needed}>
          <Text variant="body-sm/semibold">{format(needed)}</Text>

          <Text variant="body-xs/normal" color="text-default">
            {intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_PROGRESS_REQUIREMENT_LABEL)}
          </Text>
        </div>
      </div>
    </div>
  );
};
