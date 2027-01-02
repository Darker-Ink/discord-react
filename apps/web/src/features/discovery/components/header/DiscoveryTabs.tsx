import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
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

const sumWidths = (widths: number[]) =>
  widths.reduce((sum, width) => sum + width, 0) + Math.max(widths.length - 1, 0) * GAP;

/** How many fit, next to the button for the others when not all do. */
const countFitting = (widths: number[], moreWidth: number, room: number) => {
  if (sumWidths(widths) <= room) {
    return widths.length;
  }

  return widths.findLastIndex((_, index) => sumWidths([...widths.slice(0, index + 1), moreWidth]) <= room) + 1;
};

/** The pages of a kind, in the header. Those without room are in a menu. */
export const DiscoveryTabs = <Id extends string>({
  tabs,
  selectedId,
  onSelect,
  onRoomChange,
  isCovered,
}: DiscoveryTabsProps<Id>) => {
  const ref = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(0);

  const measure = useCallback(() => {
    const widths = [...measureRef.current!.children].map((element) => element.getBoundingClientRect().width);
    const moreWidth = widths.pop() ?? 0;
    const room = ref.current!.clientWidth;

    setVisibleCount(countFitting(widths, moreWidth, room));
    onRoomChange?.(room - sumWidths(widths));
  }, [onRoomChange]);

  useLayoutEffect(() => {
    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(ref.current!);

    return () => observer.disconnect();
  }, [measure, tabs]);

  const hidden = tabs.slice(visibleCount);
  const isMoreSelected = hidden.some(({ id }) => id === selectedId);

  return (
    <div ref={ref} className={clsx(styles.tabs, isCovered && styles.covered)}>
      <div ref={measureRef} className={styles.measures} aria-hidden inert>
        {tabs.map(({ id, label }) => (
          <div key={id} className={styles.tab}>
            {label}
          </div>
        ))}

        <MoreTabs tabs={[]} selectedId={null} onSelect={onSelect} />
      </div>

      <div className={styles.list} role="tablist" aria-orientation="horizontal" onKeyDown={moveTabFocus}>
        {tabs.slice(0, visibleCount).map(({ id, label }, index) => {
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
