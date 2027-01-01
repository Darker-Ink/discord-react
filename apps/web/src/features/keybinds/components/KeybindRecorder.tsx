import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Button, FocusRing } from 'discord-mana';
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { formatShortcut } from '@/features/keybinds/lib/keyNames';
import { watchPressedKeys } from '@/features/keybinds/lib/pressedKeys';
import styles from './KeybindRecorder.module.css';

interface KeybindRecorderProps {
  shortcut: string[];

  /** Once the keys are let go. */
  onChange: (shortcut: string[]) => void;

  isDisabled?: boolean;
}

const getLabel = (isRecording: boolean, shortcut: string[]) => {
  if (isRecording) {
    return intl.string(t.SHORTCUT_RECORDER_BUTTON_RECORDING);
  }

  return intl.string(shortcut.length > 0 ? t.SHORTCUT_RECORDER_BUTTON_EDIT : t.SHORTCUT_RECORDER_BUTTON);
};

/** A field that takes the keys that are pressed. Escape stops it. */
export const KeybindRecorder = ({ shortcut, onChange, isDisabled = false }: KeybindRecorderProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setRecording] = useState(false);

  const finish = useEffectEvent((keys: string[]) => {
    setRecording(false);

    if (!keys.includes('esc')) {
      onChange(keys);
    }
  });

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const input = inputRef.current;

    input?.focus();

    const stop = watchPressedKeys({
      // Ctrl and W would close the window.
      onPress: (_key, _pressed, event) => {
        event.preventDefault();
        event.stopPropagation();
      },

      onRelease: (_key, pressed) => finish(pressed),
    });

    return () => {
      stop();
      input?.blur();
    };
  }, [isRecording]);

  const toggle = (event: MouseEvent | KeyboardEvent) => {
    event.stopPropagation();
    event.preventDefault();

    if (!isDisabled) {
      setRecording(!isRecording);
    }
  };

  return (
    <FocusRing focusTarget={inputRef} ringTarget={containerRef}>
      <div
        ref={containerRef}
        className={clsx(styles.recorder, { [styles.recording]: isRecording, [styles.disabled]: isDisabled })}
        onClick={toggle}
      >
        <input
          ref={inputRef}
          type="text"
          className={styles.keys}
          placeholder={intl.string(t.SHORTCUT_RECORDER_NO_BIND)}
          value={formatShortcut(shortcut)}
          readOnly
          disabled={!isRecording || isDisabled}
        />

        <div className={styles.button}>
          <Button
            size="sm"
            variant={isRecording ? 'critical-secondary' : 'secondary'}
            text={getLabel(isRecording, shortcut)}
            disabled={isDisabled}
            onClick={toggle}
          />
        </div>
      </div>
    </FocusRing>
  );
};
