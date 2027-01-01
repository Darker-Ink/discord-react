import { useState } from 'react';
import clsx from 'clsx';
import type { SoundSelection } from '@/features/server-settings/lib/audio';
import styles from './SoundTimeline.module.css';
import { TimelineHandle, type HandleKind } from './TimelineHandle';
import { Waveform } from './Waveform';

interface SoundTimelineProps {
  audio: AudioBuffer;
  selection: SoundSelection;
  position: number;
  isPlaying: boolean;
  disabled?: boolean;
  onSelect: (selection: SoundSelection, position: number) => void;
  onSeek: (position: number) => void;
  onStop: () => void;
}

const BARS = 148;
const ZOOM = 10;

const toPercent = (part: number) => `${Math.min(Math.max(part, 0), 1) * 100}%`;

/** The waveform, with handles for the part to keep. Holding one still zooms in, to place it more exactly. */
export const SoundTimeline = ({
  audio,
  selection,
  position,
  isPlaying,
  disabled,
  onSelect,
  onSeek,
  onStop,
}: SoundTimelineProps) => {
  const [dragged, setDragged] = useState<HandleKind>();
  const [zoomedAt, setZoomedAt] = useState<number>();

  const { duration } = audio;
  const { start, end } = selection;

  const view =
    zoomedAt === undefined
      ? { start: 0, end: duration }
      : { start: zoomedAt - zoomedAt / ZOOM, end: zoomedAt + (duration - zoomedAt) / ZOOM };

  const getPart = (seconds: number) => (seconds - view.start) / (view.end - view.start);

  const getHandleProps = (kind: HandleKind, value: number) => ({
    kind,
    value,
    view,
    disabled,

    onGrab: () => {
      setDragged(kind);
      onStop();
    },

    onHold: () => setZoomedAt((current) => current ?? value),

    onRelease: () => {
      setDragged(undefined);
      setZoomedAt(undefined);
    },
  });

  return (
    <div className={styles.timeline}>
      <div className={styles.track}>
        <Waveform audio={audio} bars={BARS} part={view} />

        <div
          className={clsx(styles.cut, styles.cutStart, { [styles.moving]: dragged === 'start' })}
          style={{ width: toPercent(getPart(start)) }}
        />

        <div
          className={clsx(styles.cut, styles.cutEnd, { [styles.moving]: dragged === 'end' })}
          style={{ width: toPercent(1 - getPart(end)) }}
        />

        <TimelineHandle
          {...getHandleProps('start', start)}
          min={0}
          max={end}
          onChange={(seconds) => onSelect({ start: seconds, end }, seconds)}
        />

        <TimelineHandle
          {...getHandleProps('end', end)}
          min={start}
          max={duration}
          onChange={(seconds) => onSelect({ start, end: seconds }, start)}
        />

        <TimelineHandle
          {...getHandleProps('playhead', position)}
          min={start}
          max={end}
          isMoving={isPlaying || !!dragged}
          onChange={onSeek}
        />
      </div>
    </div>
  );
};
