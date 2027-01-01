import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Text } from 'discord-mana';
import styles from './CommonCount.module.css';

interface CommonCountProps {
  className?: string;
  count: number;
}

/** How many members gave the same answer. */
export const CommonCount = ({ className, count }: CommonCountProps) => (
  <div className={clsx(styles.count, className)}>
    <Text variant="body-xs/normal" color="text-overlay-light">
      {intl.format(t.ONBOARDING_OPTION_ROLE_COUNTS, { memberCount: count })}
    </Text>
  </div>
);
