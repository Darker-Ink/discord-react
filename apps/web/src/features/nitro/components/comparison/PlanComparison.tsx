import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Heading, isThemeLight, Text, useThemeContext } from 'discord-mana';
import basicDark from '@/features/nitro/assets/basic-logo-dark.png';
import basicLight from '@/features/nitro/assets/basic-logo-light.png';
import nitroDark from '@/features/nitro/assets/nitro-logo-dark.png';
import nitroLight from '@/features/nitro/assets/nitro-logo-light.png';
import { usePlanPrice } from '@/features/nitro/hooks/usePlanPrice';
import { getComparisonRows, type ComparisonRow } from '@/features/nitro/lib/comparison';
import { PlanValue } from './PlanValue';
import styles from './PlanComparison.module.css';

interface PlanComparisonProps {
  title: string;

  /** For someone who has Nitro already. */
  isOwned?: boolean;
}

const Row = ({ row: { label, basic, nitro } }: { row: ComparisonRow }) => (
  <tr className={styles.row}>
    <th scope="row" className={styles.label}>
      <Text variant="body-sm/normal" color="text-default">
        {label}
      </Text>
    </th>

    <td className={styles.cell}>
      <PlanValue value={basic} />
    </td>

    <td className={styles.cell}>
      <PlanValue value={nitro} />
    </td>
  </tr>
);

/** Both kinds of Nitro next to each other. */
export const PlanComparison = ({ title, isOwned = false }: PlanComparisonProps) => {
  const { theme } = useThemeContext();
  const basicPrice = usePlanPrice('basic');
  const nitroPrice = usePlanPrice('nitro');

  const isLight = isThemeLight(theme);
  const perMonth = (price = '') => `${price}/${intl.string(t.PREMIUM_SUBSCRIPTION_INTERVAL_MONTH)}`;

  const price: ComparisonRow = {
    label: intl.string(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_ROW_LABEL_PRICE),
    basic: perMonth(basicPrice),
    nitro: perMonth(nitroPrice),
  };

  return (
    <div className={styles.comparison}>
      <Heading variant="heading-xxl/semibold" className={styles.title}>
        {title}
      </Heading>

      <div className={styles.wrapper}>
        <div className={clsx(styles.highlight, isOwned && styles.owned)}>
          {!isOwned && (
            <div className={styles.pill}>
              <Text variant="body-xs/semibold" className={styles.pillText}>
                {intl.string(t.MOST_POPULAR)}
              </Text>
            </div>
          )}
        </div>

        <table className={styles.table}>
          <thead>
            <tr className={styles.header}>
              <th scope="col" className={styles.headerLabel}>
                <Heading variant="heading-lg/semibold">
                  {intl.string(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_HEADER)}
                </Heading>
              </th>

              <th scope="col" className={styles.headerCell}>
                <img
                  className={styles.logo}
                  src={isLight ? basicLight : basicDark}
                  alt={intl.string(t.PREMIUM_TIER_0)}
                />
              </th>

              <th scope="col" className={styles.headerCell}>
                <img
                  className={styles.logo}
                  src={isLight ? nitroLight : nitroDark}
                  alt={intl.string(t.PREMIUM_TIER_2)}
                />
              </th>
            </tr>
          </thead>

          <tbody>
            {[price, ...getComparisonRows()].map((row) => (
              <Row key={row.label} row={row} />
            ))}
          </tbody>
        </table>

        <div className={styles.end} />
      </div>
    </div>
  );
};
