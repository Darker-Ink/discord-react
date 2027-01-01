import { Text } from 'discord-mana';
import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { useHistory } from '@/features/server-settings/pages/automod/hooks/useHistory';
import type { PatternError } from '@/features/server-settings/pages/automod/lib/patternErrors';
import { PatternChip } from './PatternChip';
import styles from './PatternField.module.css';

const MIN_HEIGHT = 100;
const LINE_BREAKS = /[\n\t\r\f\v]/;

/** What Discord shows while there's none. */
const EXAMPLES = '^b(a|@)d$\nw(o|0)rd(s|$)';

interface Content {
  patterns: string[];

  /** What's typed for the next one. */
  text: string;
}

interface PatternFieldProps {
  patterns: string[];
  errors: Record<string, PatternError>;
  limit: number;
  onChange: (patterns: string[]) => void;
  onType: (text: string) => void;
}

/** One pattern on each line. */
export const PatternField = ({ patterns: initial, errors, limit, onChange, onType }: PatternFieldProps) => {
  const history = useHistory<Content>(() => ({ patterns: initial, text: '' }));
  const { patterns, text } = history.value;

  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [height, setHeight] = useState(MIN_HEIGHT);
  const inputRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  const tell = (next: Content) => {
    if (next.patterns !== patterns) {
      onChange(next.patterns);
    }

    if (next.text !== text) {
      onType(next.text);
    }
  };

  const change = (changes: Partial<Content>) => {
    const next = { patterns, text, ...changes };

    setSelected(new Set());
    history.change(next);
    tell(next);
  };

  const focus = () => inputRef.current?.focus({ preventScroll: true });
  const removeAt = (index: number) => change({ patterns: patterns.filter((_, other) => other !== index) });

  const add = () => {
    if (text.trim()) {
      change({ patterns: [...patterns, text], text: '' });
    }
  };

  const toggle = (index: number) => {
    const next = new Set(selected);

    if (!next.delete(index)) {
      next.add(index);
    }

    setSelected(next);
    focus();
  };

  /** Deletes what's selected, or takes the last pattern back into the field. */
  const handleBackspace = () => {
    if (selected.size > 0) {
      change({ patterns: patterns.filter((_, index) => !selected.has(index)) });

      return true;
    }

    if (text.trim() || patterns.length === 0) {
      return false;
    }

    change({ patterns: patterns.slice(0, -1), text: patterns.at(-1) ?? '' });

    return true;
  };

  const handleShortcut = (key: string) => {
    if (key === 'z' || key === 'y') {
      setSelected(new Set());
      tell(history.move(key === 'z' ? -1 : 1));

      return true;
    }

    const { selectionStart, selectionEnd } = inputRef.current ?? {};
    const isTextSelected = !text.trim() || selectionStart !== selectionEnd;

    // The first time it's only the text.
    if (key === 'a' && patterns.length > 0 && isTextSelected) {
      setSelected(new Set(patterns.keys()));

      return true;
    }

    return false;
  };

  const handleKey = ({ key, ctrlKey, metaKey }: KeyboardEvent) => {
    if (ctrlKey || metaKey) {
      return handleShortcut(key);
    }

    if (key === 'Enter' || key === 'Tab') {
      add();

      return text.trim() !== '' || key === 'Enter';
    }

    if (key === 'Escape') {
      setSelected(new Set());

      return true;
    }

    return key === 'Backspace' && handleBackspace();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (handleKey(event)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const lines = event.clipboardData
      .getData('text')
      .split(LINE_BREAKS)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length > 1) {
      event.preventDefault();
      change({ patterns: [...patterns, ...lines] });
    }
  };

  const handleResize = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId) && areaRef.current) {
      setHeight(Math.max(event.clientY - areaRef.current.getBoundingClientRect().top, MIN_HEIGHT));
    }
  };

  return (
    <div className={styles.field}>
      {/* The field in it is what the keyboard uses. */}
      <div ref={areaRef} className={styles.area} style={{ minHeight: height }} onClick={focus}>
        <div className={styles.scroller}>
          {patterns.map((pattern, index) => (
            <PatternChip
              // Two of them can be the same.
              key={`${index}-${pattern}`}
              pattern={pattern}
              error={errors[pattern]}
              isSelected={selected.has(index)}
              isNewest={index === patterns.length - 1}
              onChange={(next) => change({ patterns: patterns.with(index, next) })}
              onRemove={() => removeAt(index)}
              onSelect={() => toggle(index)}
              onLeave={focus}
            />
          ))}

          <input
            ref={inputRef}
            className={styles.input}
            placeholder={patterns.length === 0 ? EXAMPLES : undefined}
            value={text}
            onChange={(event) => change({ text: event.currentTarget.value })}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onBlur={add}
          />
        </div>

        <div
          className={styles.handle}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={handleResize}
        />
      </div>

      <Text className={styles.count} variant="body-xs/normal" color="text-muted">
        {patterns.length}/{limit}
      </Text>
    </div>
  );
};
