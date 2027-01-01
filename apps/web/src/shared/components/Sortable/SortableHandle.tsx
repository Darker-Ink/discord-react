import { intl, t } from '@discord/i18n';
import { Clickable, DragIcon, RichTooltip } from 'discord-mana';
import type { Sortable } from './useSortable';

interface SortableHandleProps {
  sortable: Sortable;
  index: number;
  label: string;
  className?: string;
}

/** Moves an item with the keyboard. */
export const SortableHandle = ({ sortable, index, label, className }: SortableHandleProps) => {
  const { ref, ...handlers } = sortable.getHandleProps(index);

  return (
    <RichTooltip
      ariaHidden
      body={intl.format(t.SORTABLE_KEYBOARD_HINT, { keysHook: (keys, key) => <strong key={key}>{keys}</strong> })}
    >
      <Clickable
        innerRef={ref}
        className={className}
        aria-label={label}
        aria-keyshortcuts="Control+D, Meta+D"
        {...handlers}
      >
        <DragIcon size="sm" color="currentColor" />
      </Clickable>
    </RichTooltip>
  );
};
