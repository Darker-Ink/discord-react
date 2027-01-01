import clsx from 'clsx';
import { Clickable, useListItem, type ClickableProps } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PickerItem.module.css';

interface PickerItemProps extends Pick<ClickableProps, 'innerRef' | 'aria-expanded' | 'aria-controls'> {
  id: string;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
  children: ReactNode;
}

/** A square to pick a badge or its colors with. It goes in a `SwatchGroup`. */
export const PickerItem = ({ id, label, isSelected, onSelect, children, ...props }: PickerItemProps) => (
  <Clickable
    {...props}
    {...useListItem(id)}
    className={clsx(styles.item, isSelected && styles.selected)}
    role="radio"
    aria-checked={isSelected}
    aria-label={label}
    onClick={onSelect}
  >
    {children}
  </Clickable>
);
