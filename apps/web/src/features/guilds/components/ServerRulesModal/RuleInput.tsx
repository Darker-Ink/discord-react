import clsx from 'clsx';
import { useState, type DragEvent } from 'react';
import { CircleXIcon, DragIcon, IconButton, TextArea } from 'discord-mana';
import styles from './RuleInput.module.css';

const RULE_LENGTH = 300;

interface RuleInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  canMove: boolean;
  isDragged: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;

  /** Another rule was dragged over this one. */
  onDragOver: () => void;
}

export const RuleInput = ({
  value,
  onChange,
  onClear,
  canMove,
  isDragged,
  onDragStart,
  onDragEnd,
  onDragOver,
}: RuleInputProps) => {
  const [isHandleHeld, setIsHandleHeld] = useState(false);

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    onDragOver();
  };

  const handleDragEnd = () => {
    setIsHandleHeld(false);
    onDragEnd();
  };

  return (
    <div
      className={clsx(styles.rule, isDragged && styles.dragged)}
      draggable={isHandleHeld}
      onDragStart={onDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
    >
      {canMove && (
        <span
          className={styles.handle}
          onPointerDown={() => setIsHandleHeld(true)}
          onPointerUp={() => setIsHandleHeld(false)}
        >
          <DragIcon size="xs" color="currentColor" />
        </span>
      )}

      <div className={styles.input}>
        <TextArea
          aria-label="Rule"
          placeholder="Enter a rule"
          maxLength={RULE_LENGTH}
          rows={1}
          autosize
          value={value}
          onChange={onChange}
        />
      </div>

      <div className={styles.clear}>
        <IconButton size="sm" variant="icon-only" icon={CircleXIcon} aria-label="Clear" onClick={onClear} />
      </div>
    </div>
  );
};
