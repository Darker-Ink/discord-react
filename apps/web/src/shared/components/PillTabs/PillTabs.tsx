import clsx from 'clsx';
import { Clickable, NumberBadge, Text } from 'discord-mana';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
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

interface PillTabsProps<Id extends string> {
  /** Of the element with what's in the open tab. */
  panelId: string;

  label: string;
  tabs: PillTab<Id>[];
  selectedId: Id;
  onSelect: (id: Id) => void;
}

/** The tabs in the bar at the top of a page. */
export const PillTabs = <Id extends string>({ panelId, label, tabs, selectedId, onSelect }: PillTabsProps<Id>) => (
  <div className={styles.tabs} role="tablist" aria-orientation="horizontal" aria-label={label} onKeyDown={moveTabFocus}>
    {tabs.map(({ id, label: text, description, count = 0, isAction }) => {
      const isSelected = id === selectedId;

      return (
        <Clickable
          key={id}
          className={clsx(styles.tab, isSelected && styles.selected, isAction && styles.action)}
          role="tab"
          tabIndex={isSelected ? 0 : -1}
          aria-label={description}
          aria-selected={isSelected}
          aria-controls={isSelected ? panelId : undefined}
          onClick={() => onSelect(id)}
        >
          <Text className={styles.label} variant="body-md/medium" color="none">
            {text}
            {count > 0 && <NumberBadge className={styles.badge} count={count} />}
          </Text>
        </Clickable>
      );
    })}
  </div>
);
