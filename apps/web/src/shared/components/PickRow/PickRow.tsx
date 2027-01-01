import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Checkbox, Clickable, FocusRing, useListItem } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PickRow.module.css';

export interface PickRowProps {
  /** In its list. */
  id: string;

  /** For screen readers. */
  label: string;

  icon: ReactNode;
  children: ReactNode;
  isSelected: boolean;
  isDisabled: boolean;

  /** Where it is in the list, for screen readers. */
  position?: { index: number; count: number };

  onToggle: () => void;
}

/** A row with a checkbox, in a list where several can be picked. */
export const PickRow = ({ id, label, icon, children, isSelected, isDisabled, position, onToggle }: PickRowProps) => {
  const listItemProps = useListItem(id);

  return (
    <FocusRing offset={{ right: 4, bottom: 4 }}>
      <Clickable
        {...listItemProps}
        aria-label={
          isSelected ? intl.formatToPlainString(t.ITEM_SELECTED_FROM_LIST_A11Y_LABEL, { text: label }) : label
        }
        aria-selected={isSelected}
        aria-disabled={isDisabled}
        aria-posinset={position && position.index + 1}
        aria-setsize={position?.count}
        className={clsx(styles.row, { [styles.disabled]: isDisabled })}
        onClick={isDisabled ? undefined : onToggle}
      >
        <div className={styles.identity}>
          <div className={styles.icon}>{icon}</div>
          {children}
        </div>

        <div className={styles.checkbox}>
          <Checkbox displayOnly usageVariant="indicator" checked={isSelected} disabled={isDisabled} />
        </div>
      </Clickable>
    </FocusRing>
  );
};
