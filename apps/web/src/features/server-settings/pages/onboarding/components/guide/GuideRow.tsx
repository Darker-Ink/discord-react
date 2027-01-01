import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { IconButton, PencilIcon, Text, Tooltip } from 'discord-mana';
import { useId, useRef, type ReactNode } from 'react';
import { DragSource } from '@/features/server-settings/pages/onboarding/components/DragSource';
import { SortableItem, type Sortable } from '@/shared/components/Sortable';
import styles from './GuideRow.module.css';

interface GuideRowProps {
  sortable: Sortable;
  index: number;
  name: string;
  editLabel: string;

  /** What's wrong with its channel or emoji. */
  error?: string;

  onEdit: () => void;
  children: ReactNode;
}

/** A task or a resource. It can be dragged by its start. */
export const GuideRow = ({ sortable, index, name, editLabel, error, onEdit, children }: GuideRowProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const errorId = useId();

  return (
    <div className={styles.place}>
      <SortableItem sortable={sortable} index={index} isVertical hasOwnSource className={styles.item} aria-label={name}>
        <div ref={ref} className={clsx(styles.row, error && styles.invalid)}>
          <DragSource
            sortable={sortable}
            index={index}
            itemRef={ref}
            className={styles.handle}
            iconClassName={styles.handleIcon}
          />

          {children}

          <Tooltip text={intl.string(t.EDIT)} ariaHidden>
            <IconButton
              icon={PencilIcon}
              size="sm"
              variant="primary"
              aria-label={editLabel}
              aria-describedby={error && errorId}
              onClick={onEdit}
            />
          </Tooltip>
        </div>
      </SortableItem>

      {error && (
        <Text id={errorId} variant="body-xs/medium" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </div>
  );
};
