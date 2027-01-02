import { intl } from '@discord/i18n';
import clsx from 'clsx';
import { NumberBadge, Text, type IconProps } from 'discord-mana';
import type { ComponentType } from 'react';
import { ListRow } from '@/shared/components/ListRow';
import styles from './PageRow.module.css';

interface PageRowProps {
  href: string;
  icon: ComponentType<IconProps>;
  name: string;

  /** What's new there, in a red badge. */
  count: number;

  isSelected: boolean;
  height: number;
}

/** A row above the conversations that leads to a page. */
export const PageRow = ({ href, icon: Icon, name, count, isSelected, height }: PageRowProps) => (
  <ListRow
    id={href}
    className={clsx(styles.row, isSelected && styles.selected)}
    href={href}
    label={count > 0 ? `${name} ${intl.data.formatNumber(count)}` : name}
    height={height}
    isSelected={isSelected}
    trailing={count > 0 && <NumberBadge className={styles.badge} count={count} aria-hidden />}
  >
    <Icon className={styles.icon} size="custom" color="currentColor" />

    <Text variant="body-md/medium" color="none">
      {name}
    </Text>
  </ListRow>
);
