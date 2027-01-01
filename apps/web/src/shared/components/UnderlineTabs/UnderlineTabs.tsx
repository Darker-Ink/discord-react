import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import { useId, useState, type ReactNode } from 'react';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import styles from './UnderlineTabs.module.css';

interface UnderlineTab {
  id: string;
  label: string;
  panel: () => ReactNode;
}

/** Small tabs on a line, with what's in the open one below. */
export const UnderlineTabs = ({ tabs }: { tabs: UnderlineTab[] }) => {
  const [selectedId, setSelectedId] = useState(tabs[0]?.id);
  const panelId = useId();

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
        {tabs.map(({ id, label }) => {
          const isSelected = id === selectedId;

          return (
            <Clickable
              key={id}
              className={clsx(styles.tab, isSelected && styles.selected)}
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              aria-selected={isSelected}
              aria-controls={isSelected ? panelId : undefined}
              onClick={() => setSelectedId(id)}
            >
              <Text className={styles.label} variant="body-sm/semibold" color="none">
                {label}
              </Text>
            </Clickable>
          );
        })}
      </div>

      <div id={panelId}>{tabs.find(({ id }) => id === selectedId)?.panel()}</div>
    </>
  );
};
