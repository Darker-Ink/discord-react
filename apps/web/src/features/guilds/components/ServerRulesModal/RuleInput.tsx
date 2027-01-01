import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { CircleXIcon, DragIcon, IconButton } from 'discord-mana';
import styles from './RuleInput.module.css';

interface RuleInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  canMove: boolean;

  /** For a rule that was just added. */
  isNew: boolean;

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
  isNew,
  isDragged,
  onDragStart,
  onDragEnd,
  onDragOver,
}: RuleInputProps) => {
  const [isHandleHeld, setIsHandleHeld] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isNew) {
      inputRef.current?.focus();
    }
  }, [isNew]);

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

      <textarea
        ref={inputRef}
        className={styles.input}
        aria-label={intl.string(t.MEMBER_VERIFICATION_RULE_PLACEHOLDER)}
        placeholder={intl.string(t.MEMBER_VERIFICATION_RULE_PLACEHOLDER)}
        maxLength={MaxLength.ServerRule}
        value={value}
        onChange={({ currentTarget }) => onChange(currentTarget.value)}
      />

      <div className={styles.clear}>
        <IconButton
          size="sm"
          variant="icon-only"
          icon={CircleXIcon}
          aria-label={intl.string(t.CLEAR)}
          onClick={onClear}
        />
      </div>
    </div>
  );
};
