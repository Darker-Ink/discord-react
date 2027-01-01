import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import type { Picker } from '@/features/profile-editor/hooks/usePicker';
import styles from './PickedDetails.module.css';

const DAY = 24 * 60 * 60 * 1000;

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) => {
  return new Date(date).toLocaleDateString(intl.currentLocale, { month: 'long', year: 'numeric', ...options });
};

const getDaysLeft = (date: string) => Math.max(Math.floor((Date.parse(date) - Date.now()) / DAY), 0).toString();

const Line = ({ children }: { children: ReactNode }) => (
  <Text variant="footnote/normal" color="text-muted">
    {children}
  </Text>
);

/** What's picked, and since when the user has it. */
export const PickedDetails = ({ picker: { items, selectedId } }: { picker: Picker }) => {
  const item = items.find(({ sku_id }) => sku_id === selectedId);

  if (!item) {
    return null;
  }

  const { name, isNitro, purchasedAt, expiresAt } = item;

  return (
    <div className={styles.frame}>
      <div className={styles.details}>
        <Heading variant="body-sm/semibold" color="text-strong">
          {name}
        </Heading>

        {expiresAt && <Line>{intl.format(t.COLLECTIBLES_DAYS_LEFT, { days: getDaysLeft(expiresAt) })}</Line>}

        <Line>
          {purchasedAt && intl.format(t.COLLECTIBLES_ACQUIRED_DATE, { date: formatDate(purchasedAt, {}) })}

          {expiresAt && (
            <>
              <br />

              {intl.format(t.COLLECTIBLES_EXPIRE_DATE, {
                date: formatDate(expiresAt, { minute: 'numeric', hour: 'numeric', day: 'numeric' }),
              })}
            </>
          )}
        </Line>

        {isNitro && <Line>{intl.string(t.COLLECTIBLES_NITRO_EXCLUSIVE_DESCRIPTION)}</Line>}
      </div>
    </div>
  );
};
