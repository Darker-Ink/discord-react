import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import { useFittingCount } from '@/shared/hooks/useFittingCount';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './DiscoveryTabs.module.css';
import { MoreTabs } from './MoreTabs';

export interface DiscoveryTab {
  id: string;
  label: string;
}

interface DiscoveryTabsProps<Id extends string> {
  tabs: (DiscoveryTab & { id: Id })[];
  selectedId: Id | null;
  onSelect: (id: Id) => void;

  /** How much is left next to all of the tabs. Less than nothing when they don't fit. */
  onRoomChange?: (room: number) => void;

  /** The search box is over the end of them. */
  isCovered: boolean;
}

const GAP = 24;

/** The pages of a kind, in the header. Those without room are in a menu. */
export const DiscoveryTabs = <Id extends string>({
  tabs,
  selectedId,
  onSelect,
  onRoomChange,
  isCovered,
}: DiscoveryTabsProps<Id>) => {
  const { rowRef, measureRef, count } = useFittingCount({ gap: GAP, items: tabs, onRoomChange });
  const hidden = tabs.slice(count);
  const isMoreSelected = hidden.some(({ id }) => id === selectedId);

  return (
    <div ref={rowRef} className={clsx(styles.tabs, isCovered && styles.covered)}>
      <div ref={measureRef} className={styles.measures} aria-hidden inert>
        {tabs.map(({ id, label }) => (
          <div key={id} className={styles.tab}>
            {label}
          </div>
        ))}

        <MoreTabs tabs={[]} selectedId={null} onSelect={onSelect} />
      </div>

      <div className={styles.list} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
        {tabs.slice(0, count).map(({ id, label }, index) => {
          const isSelected = id === selectedId;

          return (
            <Clickable
              key={id}
              className={clsx(styles.tab, isSelected && styles.selected)}
              role="tab"
              aria-selected={isSelected}
              aria-label={label}
              tabIndex={isSelected || (isMoreSelected && index === 0) ? 0 : -1}
              onClick={() => onSelect(id)}
            >
              {label}
            </Clickable>
          );
        })}

        {hidden.length > 0 && <MoreTabs tabs={hidden} selectedId={selectedId} onSelect={onSelect} />}
      </div>
    </div>
  );
};
