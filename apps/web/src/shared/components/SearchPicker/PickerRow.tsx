import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Checkbox } from 'discord-mana';
import styles from './PickerRow.module.css';

interface PickerRowProps {
  id: string;
  isActive: boolean;
  isSelected: boolean;
  isDisabled: boolean;
  onHover: () => void;
  onClick: () => void;
  children: ReactNode;
}

export const PickerRow = ({ id, isActive, isSelected, isDisabled, onHover, onClick, children }: PickerRowProps) => (
  <div
    id={id}
    role="option"
    aria-selected={isSelected}
    aria-disabled={isDisabled}
    className={clsx(styles.row, { [styles.active]: isActive, [styles.disabled]: isDisabled })}
    onMouseMove={onHover}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
  >
    <Checkbox displayOnly usageVariant="indicator" checked={isSelected} />
    <div className={styles.content}>{children}</div>
  </div>
);
