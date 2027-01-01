import clsx from 'clsx';
import { Clickable, PlusSmallIcon, Text } from 'discord-mana';
import type { KeyboardEvent, MouseEvent } from 'react';
import styles from './AddRow.module.css';

interface AddRowProps {
  /** Like "Add a rule". */
  text: string;

  onClick: (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => void;
  disabled?: boolean;
  className?: string;
}

/** A dashed row at the end of a list, to add something to it. */
export const AddRow = ({ text, onClick, disabled, className }: AddRowProps) => (
  <Clickable className={clsx(styles.row, className)} onClick={disabled ? undefined : onClick} aria-disabled={disabled}>
    <PlusSmallIcon size="md" color="currentColor" />

    <Text variant="body-md/semibold" color="interactive-text-active">
      {text}
    </Text>
  </Clickable>
);
