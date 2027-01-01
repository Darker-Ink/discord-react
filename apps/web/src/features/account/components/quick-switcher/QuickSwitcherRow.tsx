import type { MouseEvent } from 'react';
import type { QuickSwitcherRow as Row } from '@/features/account/lib/quickSwitcher/types';
import { getRowLabel } from '@/features/account/lib/quickSwitcher/rowLabels';
import styles from './QuickSwitcherRow.module.css';
import { ResultContent } from './ResultContent';

interface QuickSwitcherRowProps {
  id: string;
  row: Row;
  isSelected: boolean;
  onHover: () => void;
  onClick: () => void;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
}

export const QuickSwitcherRow = ({ id, row, isSelected, onHover, onClick, onContextMenu }: QuickSwitcherRowProps) => {
  if (row.type === 'header') {
    return (
      <div className={styles.header}>
        <div className={styles.headerText}>{row.text}</div>
      </div>
    );
  }

  return (
    <div
      id={id}
      className={styles.row}
      role="option"
      aria-label={getRowLabel(row)}
      aria-selected={isSelected}
      onMouseEnter={onHover}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      <ResultContent result={row} />
    </div>
  );
};
