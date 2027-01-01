import type { MemberDateRange } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallRightIcon, RadioIndicator, Text } from 'discord-mana';
import { formatRange } from '@/features/members/lib/dateOptions';
import styles from './DateMenu.module.css';

/** Goes on to the calendars, and shows the days that are picked. */
export const CustomRangeItem = ({ range, isFocused }: { range: MemberDateRange; isFocused: boolean }) => {
  const days = formatRange(range);

  return (
    <div className={clsx(styles.custom, isFocused && styles.focused)}>
      <div className={styles.customText}>
        <Text variant="body-sm/medium" color="none">
          {intl.string(t.MEMBER_SAFETY_DATE_OPTION_LABEL_CUSTOM)}
        </Text>

        {days && (
          <Text variant="footnote/medium" color="none">
            {days}
          </Text>
        )}
      </div>

      {range.option === 'custom' ? (
        <RadioIndicator checked />
      ) : (
        <ChevronSmallRightIcon size="custom" width={16} height={16} color="currentColor" />
      )}
    </div>
  );
};
