import clsx from 'clsx';
import { Text, Tooltip } from 'discord-mana';
import type { ReactNode } from 'react';
import { useDropPlace, useIsDragged } from '@/features/guild-list/lib/dragStore';
import { UnreadPill } from '@/shared/components/UnreadPill';
import styles from './ListItem.module.css';

interface ListItemProps {
  id: string;
  tooltip: ReactNode;
  isSelected?: boolean;
  isUnread?: boolean;
  isHovered?: boolean;
  mentionCount?: number;

  /** For folders. The pills are on its servers then. */
  isOpen?: boolean;

  /** Whether things can be dropped here, and what's in it can be dragged. */
  isMovable?: boolean;

  children: ReactNode;
}

/** One place in the server list: the pill, the tooltip, and where something would drop. */
export const ListItem = ({
  id,
  tooltip,
  isSelected = false,
  isUnread = false,
  isHovered = false,
  mentionCount = 0,
  isOpen = false,
  isMovable = false,
  children,
}: ListItemProps) => {
  const isDragged = useIsDragged(id);
  const dropPlace = useDropPlace(id);

  return (
    <div
      className={clsx(styles.item, isDragged && styles.dragged, dropPlace && styles[dropPlace])}
      data-entry-id={isMovable ? id : undefined}
      data-open={isOpen || undefined}
      data-selected={isSelected || undefined}
      data-mentioned={mentionCount > 0 || undefined}
    >
      {!isOpen && !isDragged && <UnreadPill isSelected={isSelected} isUnread={isUnread} isHovered={isHovered} />}

      <Tooltip
        asContainer
        tag="div"
        position="right"
        spacing={12}
        ariaHidden
        shouldShow={!isDragged}
        __unsupportedReactNodeAsText={
          <Text tag="div" variant="body-md/semibold" color="text-default" className={styles.tooltip}>
            {tooltip}
          </Text>
        }
      >
        <div className={styles.content}>{children}</div>
      </Tooltip>
    </div>
  );
};
