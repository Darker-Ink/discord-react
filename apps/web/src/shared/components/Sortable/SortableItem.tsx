import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './Sortable.module.css';
import type { Sortable } from './useSortable';

interface SortableItemProps {
  sortable: Sortable;
  index: number;
  className?: string;

  /** For items below each other. The line is between them then. */
  isVertical?: boolean;

  /** Something inside of it has `getSourceProps`, and the rest can't be dragged. */
  hasOwnSource?: boolean;

  children: ReactNode;
  'aria-label': string;
}

/** Something that can be dragged to another place. A line shows where it would go. */
export const SortableItem = ({
  sortable,
  index,
  className,
  isVertical = false,
  hasOwnSource = false,
  children,
  ...props
}: SortableItemProps) => {
  const { isDragged, isDropBefore, isDropAfter } = sortable.getState(index);

  return (
    <div
      {...props}
      {...(!hasOwnSource && sortable.getSourceProps(index))}
      {...sortable.getTargetProps(index)}
      className={clsx(
        styles.item,
        !hasOwnSource && styles.source,
        isVertical && styles.vertical,
        isDragged && styles.dragged,
        isDropBefore && styles.dropBefore,
        isDropAfter && styles.dropAfter,
        className,
      )}
    >
      {children}
    </div>
  );
};
