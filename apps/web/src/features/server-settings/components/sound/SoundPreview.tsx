import clsx from 'clsx';
import { Clickable, Field, PlayIcon, Spinner, StopIcon, Text } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { useSoundPlayer } from '@/features/server-settings/hooks/useSoundPlayer';
import { MAX_SOUND_LENGTH, type SoundSelection } from '@/features/server-settings/lib/audio';
import styles from './SoundPreview.module.css';
import { SoundTimeline } from './SoundTimeline';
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

const BARS = 164;

/** Plays a sound, and shows its waveform. */
export const SoundPreview = ({ url, audio, volume, disabled, selection, onSelect }: SoundPreviewProps) => {
  const range = selection ?? { start: 0, end: audio?.duration ?? 0 };
  const length = range.end - range.start;
  const { audioRef, isPlaying, position, stop, seek, toggle } = useSoundPlayer(range, volume);
  const PlayPauseIcon = isPlaying ? StopIcon : PlayIcon;

  const select = (next: SoundSelection, seconds: number) => {
    onSelect?.(next);
    seek(seconds);
  };

  return (
    <Field label={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_MODAL_PREVIEW)}>
      <div className={clsx(styles.box, { [styles.disabled]: onSelect && (!audio || disabled) })}>
        <audio ref={audioRef} src={url} preload="auto" />

        <div className={clsx({ [styles.play]: onSelect })}>
          <Clickable
            className={clsx(styles.playButton, { [styles.trimmerButton]: onSelect })}
            aria-label={isPlaying ? intl.string(t.STOP) : intl.string(t.PLAY)}
            onClick={audio && !disabled ? toggle : undefined}
          >
            <PlayPauseIcon size="xs" color="currentColor" />
          </Clickable>

          {onSelect && (
            <div className={styles.length}>
              <Text
                variant="body-xs/normal"
                color={length > MAX_SOUND_LENGTH ? 'text-feedback-warning' : 'text-feedback-positive'}
              >
                {length.toFixed(2)}s
              </Text>
            </div>
          )}
        </div>

        {!audio && <Spinner className={styles.spinner} type={Spinner.Type.SPINNING_CIRCLE} />}

        {audio && !onSelect && (
          <div className={styles.waveform}>
            <Waveform audio={audio} bars={BARS} part={range} />
          </div>
        )}

        {audio && onSelect && (
          <SoundTimeline
            audio={audio}
            selection={range}
            position={Math.min(Math.max(position, range.start), range.end)}
            isPlaying={isPlaying}
            disabled={disabled}
            onSelect={select}
            onSeek={seek}
            onStop={stop}
          />
        )}
      </div>
    </Field>
  );
};
