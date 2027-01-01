import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Tooltip, XSmallIcon } from 'discord-mana';
import { useEffect, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { PatternError } from '@/features/server-settings/pages/automod/lib/patternErrors';
import styles from './PatternChip.module.css';

const HINT_TIME = 5000;

interface PatternChipProps {
  pattern: string;
  error?: PatternError;
  isSelected: boolean;

  /** It was added last, so what's wrong with it shows right away. */
  isNewest: boolean;

  onChange: (pattern: string) => void;
  onRemove: () => void;

  /** With the control key held. */
  onSelect: () => void;

  /** The editing is over. */
  onLeave: () => void;
}

/** One of the patterns. A click edits it. */
export const PatternChip = ({
  pattern,
  error,
  isSelected,
  isNewest,
  onChange,
  onRemove,
  onSelect,
  onLeave,
}: PatternChipProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isHinting, setIsHinting] = useState(isNewest);
  const isEditing = draft !== null;

  useEffect(() => {
    const timer = setTimeout(() => setIsHinting(false), HINT_TIME);

    return () => clearTimeout(timer);
  }, []);

  const finish = () => {
    if (draft === null) {
      return;
    }

    setDraft(null);

    if (!draft.trim()) {
      onRemove();
    } else if (draft !== pattern) {
      onChange(draft);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation();

    if (['Enter', 'Tab'].includes(event.key) || (event.key === 'Backspace' && !draft?.trim())) {
      event.preventDefault();
      finish();
      onLeave();
    }
  };

  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();

    if (event.ctrlKey || event.metaKey) {
      onSelect();
    } else {
      setDraft(pattern);
    }
  };

  const renderText = () => {
    if (!error) {
      return pattern;
    }

    const end = error.start + error.length;

    return (
      <>
        {pattern.slice(0, error.start)}

        <Tooltip text={error.message} forceOpen={isHovered || (isHinting && isNewest) || undefined}>
          <span className={styles.part}>{pattern.slice(error.start, end)}</span>
        </Tooltip>

        {pattern.slice(end)}
      </>
    );
  };

  return (
    <div
      className={clsx(
        styles.chip,
        isEditing && styles.editing,
        error && !isEditing && styles.wrong,
        isSelected && styles.selected,
      )}
    >
      {isEditing ? (
        <input
          className={styles.input}
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={handleKeyDown}
          onBlur={finish}
        />
      ) : (
        <>
          <Clickable
            className={styles.text}
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {renderText()}
          </Clickable>

          <Clickable
            className={styles.remove}
            aria-label={intl.string(t.REMOVE)}
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              onRemove();
            }}
          >
            <XSmallIcon size="xxs" color="currentColor" />
          </Clickable>
        </>
      )}
    </div>
  );
};
