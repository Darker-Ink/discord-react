import { useCallback, useLayoutEffect, useRef, useState } from 'react';

interface FittingCountOptions {
  gap: number;

  /** What's kept free at the end. */
  reserved?: number;

  /** How many show even without room. */
  min?: number;

  /** What's in the row. It's measured again when this changes. */
  items: unknown;

  /** How much is left next to all of the items. Less than nothing when they don't fit. */
  onRoomChange?: (room: number) => void;
}

const sumWidths = (widths: number[], gap: number) => {
  return widths.reduce((sum, width) => sum + width, 0) + Math.max(widths.length - 1, 0) * gap;
};

/** How many fit, next to the button for the others when not all do. */
const countFitting = (widths: number[], moreWidth: number, room: number, gap: number) => {
  if (sumWidths(widths, gap) <= room) {
    return widths.length;
  }

  return widths.findLastIndex((_, index) => sumWidths([...widths.slice(0, index + 1), moreWidth], gap) <= room) + 1;
};

/**
 * How many items of a row have room in it. `rowRef` goes on the row, `measureRef` on a hidden row with all of the items
 * and, as the last one, the button that opens the others.
 */
export const useFittingCount = ({ gap, reserved = 0, min = 0, items, onRoomChange }: FittingCountOptions) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  const measure = useCallback(() => {
    const widths = [...measureRef.current!.children].map((element) => element.getBoundingClientRect().width);
    const moreWidth = widths.pop() ?? 0;
    const room = rowRef.current!.clientWidth - reserved;

    setCount(Math.max(countFitting(widths, moreWidth, room, gap), min));
    onRoomChange?.(room - sumWidths(widths, gap));
  }, [gap, reserved, min, onRoomChange]);

  useLayoutEffect(() => {
    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(rowRef.current!);

    return () => observer.disconnect();
  }, [measure, items]);

  return { rowRef, measureRef, count };
};
