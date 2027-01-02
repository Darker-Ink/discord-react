import clsx from 'clsx';
import { Clickable, NumberBadge, Text } from 'discord-mana';
import styles from './PillTabs.module.css';

export interface PillTab<Id extends string = string> {
  id: Id;
  label: string;

  /** What screen readers say when it's more than the label. */
  description?: string;

  /** In a red badge. */
  count?: number;

  /** Looks like a button until it's open. */
  isAction?: boolean;
}

interface PillTabItemProps {
  tab: PillTab;
  panelId: string;
  isSelected: boolean;
  onSelect: () => void;
}

export const PillTabItem = ({ tab, panelId, isSelected, onSelect }: PillTabItemProps) => {
  const { label, description, count = 0, isAction } = tab;

  return (
    <Clickable
      className={clsx(styles.tab, isSelected && styles.selected, isAction && styles.action)}
      role="tab"
      tabIndex={isSelected ? 0 : -1}
      aria-label={description}
      aria-selected={isSelected}
      aria-controls={isSelected ? panelId : undefined}
      onClick={onSelect}
    >
      <Text className={styles.label} variant="body-md/medium" color="none">
        {label}
        {count > 0 && <NumberBadge className={styles.badge} count={count} />}
      </Text>
    </Clickable>
  );
};
