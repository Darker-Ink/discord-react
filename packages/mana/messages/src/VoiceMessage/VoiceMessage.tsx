import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Clickable, Text } from '@discord-mana/components';
import { PauseIcon, PlayIcon } from '@discord-mana/icons';
import { useMediaContext } from '../media/MediaContext';
import { formatDuration } from '../media/MediaPlayer/formatDuration';
import { amplitudeToPerceptual, perceptualToAmplitude } from '../media/MediaPlayer/volume';
import { VolumeButton } from '../media/MediaPlayer/VolumeButton';
import {
  getPlaybackPosition,
  nextPlaybackRate,
  onOtherPlayback,
  savePlaybackPosition,
  usePlaybackRate,
} from './playback';
import { Waveform } from './Waveform';
import styles from './VoiceMessage.module.css';

/** How long the player stays as it was at the end before it looks new again. */
const RESET_MS = 500;
const SAVE_EVERY_MS = 1000;

export interface VoiceMessageProps {
  src: string;
  /** Base64, as the API sends it. */
  waveform?: string;
  /** Known before the sound is loaded. */
  durationSecs?: number;
  onPlay?: (autoPlayed: boolean, currentTimeMs: number, durationMs: number) => void;
}

/** The player of a voice message: waveform, time, speed and volume. */
export const VoiceMessage = ({ src, waveform, durationSecs, onPlay }: VoiceMessageProps) => {
  const { i18n } = useMediaContext();
  const rate = usePlaybackRate();
  const audio = useRef<HTMLAudioElement>(null);
  const resetTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [startPosition] = useState(() => getPlaybackPosition(src));
  const [hasPlayed, setHasPlayed] = useState(startPosition > 0);
  const [currentTime, setCurrentTime] = useState(startPosition);
  const [duration, setDuration] = useState(durationSecs);
  const [playing, setPlaying] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [preload, setPreload] = useState<'none' | 'metadata'>('none');

  useEffect(() => () => clearTimeout(resetTimeout.current), []);

  useEffect(() => {
    if (audio.current && startPosition > 0) audio.current.currentTime = startPosition;
  }, [startPosition]);

  useEffect(() => {
    const media = audio.current!;

    media.volume = volume;
    media.muted = muted;
    media.playbackRate = rate;
  }, [muted, rate, volume]);

  useEffect(() => {
    const media = audio.current!;

    if (playing && !dragging) void media.play().catch(() => undefined);
    else media.pause();
  }, [dragging, playing]);

  useEffect(() => {
    if (!playing) return;

    return onOtherPlayback(src, () => setPlaying(false));
  }, [playing, src]);

  useEffect(() => {
    if (!playing || dragging) return;

    let frame = 0;

    const update = () => {
      setCurrentTime(audio.current?.currentTime ?? 0);
      frame = requestAnimationFrame(update);
    };

    update();

    const interval = setInterval(() => savePlaybackPosition(src, audio.current?.currentTime ?? 0), SAVE_EVERY_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(interval);
    };
  }, [dragging, playing, src]);

  const finish = () => {
    savePlaybackPosition(src, 0);
    setPlaying(false);

    resetTimeout.current ??= setTimeout(() => {
      setHasPlayed(false);
      resetTimeout.current = undefined;
    }, RESET_MS);
  };

  const togglePlaying = () => {
    if (playing) savePlaybackPosition(src, audio.current?.currentTime ?? 0);
    else {
      setHasPlayed(true);
      onPlay?.(false, currentTime, (audio.current?.duration ?? 0) * 1000);
    }

    setPlaying(!playing);
  };

  const seek = (part: number) => {
    if (duration == null || !audio.current) return;

    audio.current.currentTime = part * duration;
    setCurrentTime(part * duration);
    setHasPlayed(true);
    clearTimeout(resetTimeout.current);
    resetTimeout.current = undefined;
  };

  const handleDragEnd = () => {
    const time = audio.current?.currentTime ?? 0;

    setDragging(false);

    if (time === duration) finish();
    else savePlaybackPosition(src, time);
  };

  const shownSeconds = duration != null ? Math.ceil(hasPlayed ? duration - currentTime : duration) : null;
  const PlaybackIcon = playing ? PauseIcon : PlayIcon;

  return (
    <div
      className={clsx(styles.container, { [styles.playing]: playing })}
      role="region"
      aria-label={i18n.VOICE_MESSAGE}
      onMouseEnter={() => setPreload('metadata')}
    >
      <div className={styles.ripple} />

      <Clickable
        className={styles.playButton}
        onClick={togglePlaying}
        aria-label={playing ? i18n.PAUSE_VOICE_MESSAGE : i18n.PLAY_VOICE_MESSAGE}
      >
        <PlaybackIcon className={styles.playIcon} color="currentColor" size="sm" />
      </Clickable>

      <audio
        ref={audio}
        className={styles.audio}
        src={src}
        preload={preload}
        onEnded={() => {
          if (!dragging) finish();
        }}
        onLoadedMetadata={(event) => {
          if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration);
        }}
      />

      <Waveform
        waveform={waveform}
        currentTime={currentTime}
        duration={duration ?? 1}
        playing={playing}
        hasPlayed={hasPlayed}
        onDrag={seek}
        onDragStart={() => setDragging(true)}
        onDragEnd={handleDragEnd}
      />

      <Text variant="body-sm/normal" className={styles.time} tabularNumbers>
        {shownSeconds != null ? formatDuration(shownSeconds) : '--:--'}
      </Text>

      <Clickable className={styles.rateButton} onClick={nextPlaybackRate} aria-label={i18n.PLAYBACK_RATE(rate)}>
        <Text variant="body-xs/semibold" className={styles.rate}>
          {`${String(rate).replace(/^0/, '')}X`}
        </Text>
      </Clickable>

      <VolumeButton
        className={styles.volumeButton}
        iconClassName={styles.volumeIcon}
        iconColor="currentColor"
        sliderWrapperClassName={styles.volumeSlider}
        muted={muted}
        value={amplitudeToPerceptual(volume, 1)}
        maxValue={1}
        onValueChange={(value) => {
          const next = perceptualToAmplitude(value, 1);

          setMuted(next === 0);
          setVolume(next);
        }}
        onToggleMute={() => setMuted(!muted)}
      />
    </div>
  );
};
