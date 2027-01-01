import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './Sortable.module.css';
import type { Sortable } from './useSortable';

interface SortableItemProps {
  sortable: Sortable;
  index: number;
  className?: string;
  children: ReactNode;
  'aria-label': string;
}

/** Something that can be dragged to another place. A line shows where it would go. */
export const SortableItem = ({ sortable, index, className, children, ...props }: SortableItemProps) => {
  const { isDragged, isDropBefore, isDropAfter } = sortable.getState(index);

  return (
    <div
      {...props}
      {...sortable.getItemProps(index)}
      className={clsx(
        styles.item,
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
