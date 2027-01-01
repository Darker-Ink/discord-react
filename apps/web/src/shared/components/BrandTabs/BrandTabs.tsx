import { clsx } from 'clsx';
import { Clickable } from 'discord-mana';
import type { ReactNode } from 'react';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './BrandTabs.module.css';

interface BrandTab<Id> {
  id: Id;
  label: ReactNode;

  /** When screen readers should hear something else. */
  'aria-label'?: string;
}

interface BrandTabsProps<Id> {
  tabs: BrandTab<Id>[];
  selected: Id;
  onSelect: (id: Id) => void;
  className?: string;
  tabClassName?: string;
}

/** Tabs on a line, and the open one in Discord's blue. What's in them goes below it. */
export const BrandTabs = <Id extends string | number>({
  tabs,
  selected,
  onSelect,
  className,
  tabClassName,
}: BrandTabsProps<Id>) => (
  <div className={clsx(styles.tabs, className)} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
    {tabs.map(({ id, label, 'aria-label': ariaLabel }) => {
      const isSelected = id === selected;

      return (
        <Clickable
          key={id}
          className={clsx(styles.tab, isSelected && styles.selected, tabClassName)}
          role="tab"
          tabIndex={isSelected ? 0 : -1}
          aria-label={ariaLabel}
          aria-selected={isSelected}
          onClick={() => onSelect(id)}
        >
          {label}
        </Clickable>
      );
    })}
  </div>
);
