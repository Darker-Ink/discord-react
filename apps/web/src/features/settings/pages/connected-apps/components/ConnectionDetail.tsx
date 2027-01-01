import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text, Tooltip } from 'discord-mana';
import type { Detail } from '@/features/settings/pages/connected-apps/lib/details';
import styles from './ConnectionDetails.module.css';

const MILLION = 1_000_000;

const formatCount = (count: number) => {
  return count < MILLION
    ? intl.data.formatNumber(count)
    : intl.formatToPlainString(t.NUMBER_ABBREVIATIONS_MILLION, { num: (count / MILLION).toFixed(1) });
};

interface ConnectionDetailProps {
  detail: Detail;
  value: string;
}

export const ConnectionDetail = ({ detail, value }: ConnectionDetailProps) => {
  if (detail.kind === 'tag') {
    return (
      <Text
        variant="footnote/normal"
        color="text-default"
        className={clsx(styles.detail, styles.tag, detail.isGreen && styles.green)}
      >
        {intl.string(detail.label)}
      </Text>
    );
  }

  const count = Number(value);

  if (detail.kind === 'items') {
    const name = intl.string(detail.name);

    return (
      <div className={clsx(styles.detail, styles.items)}>
        <Tooltip text={name}>
          <img className={styles.game} src={detail.icon} alt={name} />
        </Tooltip>

        <Text variant="footnote/normal" color="text-default">
          {intl.format(t.CONNECTIONS_STEAM_ITEMS, { count })}
        </Text>
      </div>
    );
  }

  return (
    <Text variant="footnote/normal" color="text-default" className={styles.detail}>
      {intl.format(detail.message, { count, value: `${formatCount(count)}${detail.isPercent ? '%' : ''}` })}
    </Text>
  );
};
