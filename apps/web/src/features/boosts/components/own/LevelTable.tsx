import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, Heading, Text, XSmallIcon } from 'discord-mana';
import { getLevelRows, LEVELS } from '@/features/boosts/lib/levelRows';
import { getLevelName } from '@/features/boosts/lib/levelName';
import { clsx } from 'clsx';
import styles from './LevelTable.module.css';

const Value = ({ value }: { value: boolean | string | number }) => {
  if (typeof value !== 'boolean') {
    return (
      <Text variant="body-md/semibold" color="text-strong">
        {value}
      </Text>
    );
  }

  const Icon = value ? CheckmarkLargeIcon : XSmallIcon;

  return <Icon size="md" color="currentColor" className={value ? styles.included : styles.missing} />;
};

/** What each boost level gives a server. */
export const LevelTable = () => (
  <div className={styles.table}>
    <div className={clsx(styles.row, styles.header)}>
      <div className={styles.label}>
        <Heading variant="heading-lg/semibold" color="text-default">
          {intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_TIER_COMPARISON_TABLE_COLUMN_HEADING_PERKS)}
        </Heading>
      </div>

      {LEVELS.map(({ level, boosts }) => (
        <div key={level} className={styles.cell}>
          <Heading variant="heading-lg/semibold" color="text-default">
            {getLevelName(level)}
          </Heading>

          <Text variant="body-sm/medium" color="text-muted">
            {intl.format(t.PREMIUM_GUILD_PERKS_MODAL_HEADER_SUBSCRIPTION_COUNT, { subscriptions: boosts })}
          </Text>
        </div>
      ))}
    </div>

    {getLevelRows().map(({ label, values }) => (
      <div key={label} className={styles.row}>
        <div className={styles.label}>
          <Text variant="body-md/medium" color="text-muted">
            {label}
          </Text>
        </div>

        {values.map((value, index) => (
          <div key={LEVELS[index]?.level} className={styles.cell}>
            <Value value={value} />
          </div>
        ))}
      </div>
    ))}
  </div>
);
