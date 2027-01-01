import { MaxLength } from '@discord/core';
import { useState, type DragEvent, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import { CircleXIcon, Clickable, DragIcon, IconButton, TextInput } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { toSingleLine } from '@/features/server-settings/lib/formQuestions';
import styles from './ChoiceRow.module.css';

interface ChoiceRowProps {
  text: string;
  number: number;
  autoFocus: boolean;

  /** This is the one being dragged. */
  isDragging: boolean;

  onChange: (text: string) => void;
  onRemove: () => void;

  /** Up is -1, down is 1. */
  onMove: (direction: -1 | 1) => void;

  onDragStart: () => void;
  onDragEnter: () => void;
  onDragEnd: () => void;
}

/** One choice of a question: its text, and a handle to move it with the mouse or the arrow keys. */
export const ChoiceRow = ({
  text,
  number,
  autoFocus,
  isDragging,
  onChange,
  onRemove,
  onMove,
  onDragStart,
  onDragEnter,
  onDragEnd,
}: ChoiceRowProps) => {
  // Only the handle drags, so text in the input can still be selected.
  const [isHeld, setIsHeld] = useState(false);

  const label = intl.formatToPlainString(t.MEMBER_VERIFICATION_MULTIPLE_CHOICE_PLACEHOLDER, { index: number });

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      onMove(event.key === 'ArrowUp' ? -1 : 1);
    }
  };

  const handleDragStart = (event: DragEvent) => {
    event.dataTransfer.effectAllowed = 'move';
    onDragStart();
  };

  return (
    <div
      className={clsx(styles.row, { [styles.dragging]: isDragging })}
      draggable={isHeld}
      onDragStart={handleDragStart}
      onDragEnter={onDragEnter}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => event.preventDefault()}
      onDragEnd={() => {
        setIsHeld(false);
        onDragEnd();
      }}
    >
      <span className={styles.radio} />

      <div className={styles.input}>
        <TextInput
          autoFocus={autoFocus}
          placeholder={label}
          maxLength={MaxLength.FormChoice}
          value={text}
          onChange={(value) => onChange(toSingleLine(value))}
        />

        <div className={styles.removeButton}>
          <IconButton
            type="button"
            icon={CircleXIcon}
            size="sm"
            variant="icon-only"
            aria-label={intl.string(t.CLEAR)}
            onClick={onRemove}
          />
        </div>
      </div>

      <Clickable
        className={styles.handle}
        aria-label={intl.formatToPlainString(t.GUILD_SPACE_WIDGET_REORDER_A11Y_LABEL, { widgetName: label })}
        onMouseDown={() => setIsHeld(true)}
        onMouseUp={() => setIsHeld(false)}
        onKeyDown={handleKeyDown}
      >
        <DragIcon size="xs" color="currentColor" />
      </Clickable>
    </div>
  );
};
