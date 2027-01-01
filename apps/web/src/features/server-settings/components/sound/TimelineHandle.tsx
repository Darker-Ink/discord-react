import type { KeyboardEvent, PointerEvent } from 'react';
import clsx from 'clsx';
import { ChevronSmallLeftIcon, ChevronSmallRightIcon, FocusRing } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import styles from './TimelineHandle.module.css';

interface TimelineHandleProps {
  kind: 'start' | 'end' | 'playhead';

  /** Where it is and how far it can go, in seconds. */
  value: number;

  min: number;
  max: number;

  /** The length of the whole timeline. */
  duration: number;

  disabled?: boolean;
  onChange: (seconds: number) => void;
}

const KEY_STEP = 0.05;

const LABELS = { start: t.CLIPS_CROP_START, end: t.CLIPS_CROP_END, playhead: t.WIDGETS_CLIPS_GALLERY_SEEK };

/** Something to drag over a sound's waveform. The arrow keys move it too. */
export const TimelineHandle = ({ kind, value, min, max, duration, disabled, onChange }: TimelineHandleProps) => {
  const moveTo = (seconds: number) => onChange(Math.min(Math.max(seconds, min), max));

  const drag = (event: PointerEvent<HTMLElement>) => {
    const track = event.currentTarget.parentElement;

    if (event.currentTarget.hasPointerCapture(event.pointerId) && track) {
      const { left, width } = track.getBoundingClientRect();

      moveTo(((event.clientX - left) / width) * duration);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];

    if (direction && !disabled) {
      event.preventDefault();
      moveTo(value + direction * KEY_STEP);
    }
  };

  return (
    <FocusRing>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={intl.string(LABELS[kind])}
        aria-disabled={disabled}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value.toFixed(2)}s`}
        className={clsx(styles.handle, styles[kind])}
        style={{ left: `${(value / duration) * 100}%` }}
        onPointerDown={(event) => {
          if (event.button === 0 && !disabled) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
        }}
        onPointerMove={drag}
        onKeyDown={handleKeyDown}
      >
        {kind !== 'playhead' && (
          <span className={styles.grip}>
            {kind === 'start' ? (
              <ChevronSmallRightIcon size="xs" color="currentColor" />
            ) : (
              <ChevronSmallLeftIcon size="xs" color="currentColor" />
            )}
          </span>
        )}
      </div>
    </FocusRing>
  );
};
