import { DragIcon } from 'discord-mana';
import type { RefObject } from 'react';
import type { Sortable } from '@/shared/components/Sortable';

interface DragSourceProps {
  sortable: Sortable;
  index: number;

  /** The whole item, which follows the mouse. */
  itemRef: RefObject<HTMLElement | null>;

  className: string;
  iconClassName: string;
}

/** What an item is dragged by. */
export const DragSource = ({ sortable, index, itemRef, className, iconClassName }: DragSourceProps) => (
  <div className={className} {...sortable.getSourceProps(index, itemRef)}>
    <DragIcon className={iconClassName} size="xs" color="currentColor" />
  </div>
);
