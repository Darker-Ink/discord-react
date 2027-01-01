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
}

export const QuickSwitcherRow = ({ id, row, isSelected, onHover, onClick }: QuickSwitcherRowProps) => {
  if (row.type === 'header') {
    return (
      <div className={styles.header} role="presentation">
        {row.text}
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
      onMouseMove={onHover}
      onClick={onClick}
    >
      <ResultContent result={row} />
    </div>
  );
};
