import { AdvancedScrollerThin, useRenderWindow, useResizeObserver, type AdvancedScrollerHandle } from 'discord-mana';
import clsx from 'clsx';
import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from 'react';
import { layOutMasonry, type Box, type MasonryOptions } from '@/features/gifs/lib/masonry';
import { isMoveKey, moveInMasonry } from '@/features/gifs/lib/moveInMasonry';
import styles from './Masonry.module.css';

/** How much is ready above and below what's on the screen, in pixels. */
const MARGIN = 400;

/** What stays visible around the item that the arrow keys went to. */
const FOCUS_MARGIN = 10;

interface MasonryProps extends Omit<MasonryOptions, 'width'> {
  className?: string;
  renderItem: (index: number, style: Box, isFocused: boolean) => ReactNode;

  /** Under the items, over the whole width. */
  footer?: ReactNode;

  /** Called for Enter on the item that the arrow keys went to. */
  onSelect?: (index: number, options: { shiftKey: boolean }) => void;

  /** How much is left under what's on the screen, in pixels. */
  onScroll?: (left: number) => void;
}

/** Columns of items that each have their own height. Only what's near the screen is there. */
export const Masonry = ({
  count,
  maxColumns,
  getHeight,
  className,
  renderItem,
  footer,
  onSelect,
  onScroll,
}: MasonryProps) => {
  const scrollerRef = useRef<AdvancedScrollerHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [scrollTop, setScrollTop] = useState(0);
  const [focused, setFocused] = useState<number | null>(null);
  const view = useRenderWindow();

  useResizeObserver(
    containerRef,
    () => {
      const { offsetWidth: width, offsetHeight: height } = containerRef.current!;

      setSize({ width, height });
    },
    [],
    { fireOnMount: true },
  );

  const layout = useMemo(
    () => layOutMasonry({ count: size.width > 0 ? count : 0, width: size.width, maxColumns, getHeight }),
    [count, size.width, maxColumns, getHeight],
  );

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Enter' && focused !== null) {
      event.preventDefault();
      event.stopPropagation();
      onSelect?.(focused, event);
    }

    if (!isMoveKey(event.key)) {
      return;
    }

    const next = moveInMasonry(layout, focused, event.key);

    setFocused(next);

    if (next !== null) {
      const { top, height } = layout.boxes[next];

      scrollerRef.current?.scrollIntoViewRect({ start: top - FOCUS_MARGIN, end: top + height + FOCUS_MARGIN });
    }
  });

  // The search keeps the focus while the arrow keys move.
  useEffect(() => {
    if (!onSelect) {
      return;
    }

    const listener = (event: KeyboardEvent) => handleKeyDown(event);

    view.document.addEventListener('keydown', listener, true);

    return () => view.document.removeEventListener('keydown', listener, true);
  }, [view, onSelect]);

  const isNear = ({ top, height }: { top: number; height: number }) => {
    return top < scrollTop + size.height + MARGIN && top + height > scrollTop - MARGIN;
  };

  return (
    <div ref={containerRef} className={clsx(styles.container, className)}>
      <AdvancedScrollerThin
        ref={scrollerRef}
        fade
        className={styles.scroller}
        onScroll={({ currentTarget }) => {
          setScrollTop(currentTarget.scrollTop);
          onScroll?.(currentTarget.scrollHeight - currentTarget.scrollTop);
        }}
      >
        <div className={styles.items} style={{ height: layout.height }}>
          {layout.boxes.map((box, index) => isNear(box) && renderItem(index, box, index === focused))}
        </div>

        {size.width > 0 && footer}
      </AdvancedScrollerThin>
    </div>
  );
};
