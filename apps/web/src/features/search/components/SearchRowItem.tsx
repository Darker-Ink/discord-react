import { Clickable } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SearchRowItem.module.css';

export interface SearchRow {
  id: string;
  icon?: ReactNode;
  label: ReactNode;

  /** The second line. */
  sublabel?: ReactNode;

  onSelect: () => void;
}

interface SearchRowItemProps {
  row: SearchRow;
  domId: string;
  isSelected: boolean;
}

export const SearchRowItem = ({ row, domId, isSelected }: SearchRowItemProps) => (
  <Clickable
    id={domId}
    role="option"
    tabIndex={-1}
    aria-selected={isSelected}
    className={styles.row}
    onClick={row.onSelect}
  >
    <div className={styles.content}>
      {row.icon && <span className={styles.icon}>{row.icon}</span>}

      {row.sublabel ? (
        <div>
          {row.label}
          {row.sublabel}
        </div>
      ) : (
        row.label
      )}
    </div>
  </Clickable>
);
