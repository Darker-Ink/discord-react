import { Clickable, Field, PlayIcon, StopIcon, Text } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { useSoundPlayer } from '@/features/server-settings/hooks/useSoundPlayer';
import { MAX_SOUND_LENGTH, type SoundSelection } from '@/features/server-settings/lib/audio';
import styles from './SoundPreview.module.css';
import { TimelineHandle } from './TimelineHandle';
import { Waveform } from './Waveform';

interface SoundPreviewProps {
  url: string;

  /** Missing while it loads. */
  audio?: AudioBuffer;

  volume: number;
  disabled?: boolean;

  /** With these two, people can choose which part to keep. */
  selection?: SoundSelection;

  onSelect?: (selection: SoundSelection) => void;
}

const formatPercent = (part: number) => `${part * 100}%`;

/** Plays a sound, and shows its waveform. */
export const SoundPreview = ({ url, audio, volume, disabled, selection, onSelect }: SoundPreviewProps) => {
  const duration = audio?.duration ?? 0;
  const { start, end } = selection ?? { start: 0, end: duration };
  const { audioRef, isPlaying, position, seek, toggle } = useSoundPlayer({ start, end }, volume);
  const playhead = Math.min(Math.max(position, start), end);
  const PlayPauseIcon = isPlaying ? StopIcon : PlayIcon;

  const select = (next: SoundSelection, seconds: number) => {
    onSelect?.(next);
    seek(seconds);
  };

  return (
    <Field label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_PREVIEW)}>
      <div className={styles.box}>
        <audio ref={audioRef} src={url} preload="auto" />

        <div className={styles.play}>
          <Clickable
            className={styles.playButton}
            aria-label={isPlaying ? intl.string(t.STOP) : intl.string(t.PLAY)}
            onClick={audio && !disabled ? toggle : undefined}
          >
            <PlayPauseIcon size="xs" color="currentColor" />
          </Clickable>

          {onSelect && (
            <Text
              className={styles.duration}
              variant="body-xs/normal"
              color={end - start > MAX_SOUND_LENGTH ? 'text-feedback-warning' : 'text-feedback-positive'}
            >
              {(end - start).toFixed(2)}s
            </Text>
          )}
        </div>

        <div className={styles.timeline}>
          {audio && (
            <>
              <Waveform audio={audio} />

              {onSelect && (
                <>
                  <div className={styles.cutStart} style={{ width: formatPercent(start / duration) }} />
                  <div className={styles.cutEnd} style={{ width: formatPercent(1 - end / duration) }} />

                  <TimelineHandle
                    kind="start"
                    value={start}
                    min={0}
                    max={end}
                    duration={duration}
                    disabled={disabled}
                    onChange={(seconds) => select({ start: seconds, end }, seconds)}
                  />

                  <TimelineHandle
                    kind="playhead"
                    value={playhead}
                    min={start}
                    max={end}
                    duration={duration}
                    disabled={disabled}
                    onChange={seek}
                  />

                  <TimelineHandle
                    kind="end"
                    value={end}
                    min={start}
                    max={duration}
                    duration={duration}
                    disabled={disabled}
                    onChange={(seconds) => select({ start, end: seconds }, start)}
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </Field>
  );
};
