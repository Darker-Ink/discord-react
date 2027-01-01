import { useCallback, useState } from 'react';

interface FirstRow {
  /** Where its last item ends. */
  end: number;

  /** Whether there are more rows. */
  isOverflowing: boolean;
}

const measure = (list: HTMLElement): FirstRow => {
  const { left, top } = list.getBoundingClientRect();
  const rects = Array.from(list.children, (item) => item.getBoundingClientRect());
  const inFirstRow = rects.filter((rect) => rect.top - top <= rect.height / 2);

  return {
    end: Math.max(0, ...inFirstRow.map(({ right }) => right - left)),
    isOverflowing: inFirstRow.length < rects.length,
  };
};

/** For lists that wrap but only show one row, to put something right after it. Give `ref` to the list. */
export const useFirstRow = () => {
  const [row, setRow] = useState<FirstRow>({ end: 0, isOverflowing: false });

  const ref = useCallback((list: HTMLElement | null) => {
    if (!list) {
      return;
    }

    const update = () => setRow(measure(list));
    const sizes = new ResizeObserver(update);
    const items = new MutationObserver(update);

    sizes.observe(list);
    items.observe(list, { childList: true });

    return () => {
      sizes.disconnect();
      items.disconnect();
    };
  }, []);

  return { ref, ...row };
};
