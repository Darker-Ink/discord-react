import clsx from 'clsx';
import { Clickable, Text, type MenuIconComponent } from 'discord-mana';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './SegmentedControl.module.css';

export interface Segment<Id extends string = string> {
  id: Id;
  label: string;
  Icon?: MenuIconComponent;
}

interface SegmentedControlProps<Id extends string> {
  segments: Segment<Id>[];
  selectedId: Id;
  onSelect: (id: Id) => void;
}

/** Tabs next to each other in one box. */
export const SegmentedControl = <Id extends string>({ segments, selectedId, onSelect }: SegmentedControlProps<Id>) => (
  <div className={styles.control} role="tablist" onKeyDown={moveTabFocus}>
    {segments.map(({ id, label, Icon }) => {
      const isSelected = id === selectedId;

      return (
        <Clickable
          key={id}
          className={clsx(styles.segment, isSelected && styles.selected)}
          role="tab"
          tabIndex={isSelected ? 0 : -1}
          aria-selected={isSelected}
          onClick={() => onSelect(id)}
        >
          <Text className={styles.label} variant="body-sm/medium" color="none">
            {Icon && <Icon size="xs" color="currentColor" />}
            {label}
          </Text>
        </Clickable>
      );
    })}
  </div>
);
