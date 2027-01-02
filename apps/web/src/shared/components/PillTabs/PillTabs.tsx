import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import { PillTabItem, type PillTab } from './PillTabItem';
import styles from './PillTabs.module.css';

export interface PillTabsProps<Id extends string> {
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
    {tabs.map((tab) => (
      <PillTabItem
        key={tab.id}
        tab={tab}
        panelId={panelId}
        isSelected={tab.id === selectedId}
        onSelect={() => onSelect(tab.id)}
      />
    ))}
  </div>
);
