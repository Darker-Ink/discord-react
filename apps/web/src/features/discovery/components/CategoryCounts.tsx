import { intl } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import styles from './CategoryCounts.module.css';
import type { CountedItem } from './CountMenuButton';

interface CategoryCountsProps {
  items: CountedItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** The categories of what was found, next to it, with how many are in each. */
export const CategoryCounts = ({ items, selectedId, onSelect }: CategoryCountsProps) => (
  <div className={styles.list}>
    {items.map(({ id, name, count }) => (
      <Clickable
        key={id}
        className={clsx(styles.category, id === selectedId && styles.selected)}
        onClick={() => onSelect(id)}
      >
        <Text className={styles.name} variant="body-sm/medium" color="text-strong">
          {name}
        </Text>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.data.formatNumber(count)}
        </Text>
      </Clickable>
    ))}
  </div>
);
