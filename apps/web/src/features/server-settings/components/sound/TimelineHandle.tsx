import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import clsx from 'clsx';
import { ChevronSmallLeftIcon, ChevronSmallRightIcon, FocusRing } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import type { SoundSelection } from '@/features/server-settings/lib/audio';
import styles from './TimelineHandle.module.css';

export type HandleKind = 'start' | 'end' | 'playhead';

interface TimelineHandleProps {
  kind: HandleKind;

  /** Where it is and how far it can go, in seconds. */
  value: number;

  min: number;
  max: number;

  /** What the timeline shows of the sound. */
  view: SoundSelection;

  /** Without it, it glides to where it goes. */
  isMoving?: boolean;

  disabled?: boolean;

  onChange: (seconds: number) => void;
  onGrab: () => void;

  /** Someone keeps it still while dragging it. */
  onHold: () => void;

  onRelease: () => void;
}

const KEY_STEP = 0.05;
const HOLD_DELAY = 500;

const LABELS = { start: t.CLIPS_CROP_START, end: t.CLIPS_CROP_END, playhead: t.WIDGETS_CLIPS_GALLERY_SEEK };

/** Something to drag over a sound's waveform. The arrow keys move it too. */
export const TimelineHandle = ({
  kind,
  value,
  min,
  max,
  view,
  isMoving,
  disabled,
  onChange,
  onGrab,
  onHold,
  onRelease,
}: TimelineHandleProps) => {
  const [isDragging, setIsDragging] = useState(false);

  /** How far from the handle's position it was grabbed, in pixels. */
  const grabOffset = useRef(0);

  const length = view.end - view.start;
  const part = (value - view.start) / length;

  const moveTo = (seconds: number) => onChange(Math.min(Math.max(seconds, min), max));
  const getTrack = (handle: HTMLElement) => handle.parentElement!.getBoundingClientRect();

  const grab = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || disabled) {
      return;
    }

    const { left, width } = getTrack(event.currentTarget);

    grabOffset.current = event.clientX - left - part * width;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    onGrab();
  };

  const drag = (event: PointerEvent<HTMLElement>) => {
    if (isDragging) {
      const { left, width } = getTrack(event.currentTarget);

      moveTo(view.start + ((event.clientX - grabOffset.current - left) / width) * length);
    }
  };

  const release = () => {
    setIsDragging(false);
    onRelease();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];

    if (direction && !disabled) {
      event.preventDefault();
      moveTo(value + direction * KEY_STEP);
    }
  };

  const hold = useEffectEvent(onHold);

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    const timeout = setTimeout(() => hold(), HOLD_DELAY);

    return () => clearTimeout(timeout);
  }, [isDragging, value]);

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
        className={clsx(styles.handle, styles[kind], { [styles.moving]: isDragging || isMoving })}
        style={{ left: `${part * 100}%` }}
        onPointerDown={grab}
        onPointerMove={drag}
        onLostPointerCapture={release}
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
