import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import chroma from 'chroma-js';
import { tokens, useToken } from '@discord-mana/components';
import { addBar, AnimatedBar, countBars, decodeWaveform, fitLevels, getWaveformWidth } from './waveform';
import styles from './VoiceMessage.module.css';

const HEIGHT = 32;
const FADE_MS = 200;

interface Colors {
  track: string;
  played: string;
  waiting: string;
}

const useColors = (hasPlayed: boolean, playing: boolean): Colors => {
  const muted = useToken(tokens.colors.BACKGROUND_MOD_MUTED).hex();
  const text = useToken(tokens.colors.INTERACTIVE_TEXT_DEFAULT).hex();
  const activeText = useToken(tokens.colors.INTERACTIVE_TEXT_ACTIVE).hex();
  const brand = useToken(tokens.unsafe_rawColors.BRAND_430).hex();
  const white = useToken(tokens.unsafe_rawColors.WHITE).hex();
  const track = playing ? brand : muted;

  return {
    track,
    played: playing ? white : hasPlayed ? activeText : text,
    waiting: hasPlayed ? track : text,
  };
};

const mixColors = (from: Colors, to: Colors, part: number): Colors => ({
  track: chroma.mix(from.track, to.track, part).hex(),
  played: chroma.mix(from.played, to.played, part).hex(),
  waiting: chroma.mix(from.waiting, to.waiting, part).hex(),
});

export interface WaveformProps {
  waveform: string | undefined;
  currentTime: number;
  duration: number;
  playing: boolean;
  /** Before the first play, and a moment after the end, every bar is in the color of the text. */
  hasPlayed: boolean;
  onDrag: (part: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

/** The bars of a voice message. Dragging over them seeks. */
export const Waveform = ({
  waveform,
  currentTime,
  duration,
  playing,
  hasPlayed,
  onDrag,
  onDragStart,
  onDragEnd,
}: WaveformProps) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState<number>();
  const [dragging, setDragging] = useState(false);
  const bars = useRef<AnimatedBar[]>([]);
  const fade = useRef<{ from: Colors; startedAt: number } | null>(null);
  const shownColors = useRef<Colors | null>(null);
  const handlers = useRef({ onDrag, onDragEnd });
  const levels = useMemo(
    () => fitLevels(decodeWaveform(waveform), width == null ? undefined : countBars(width)),
    [waveform, width],
  );

  const { track, played, waiting } = useColors(hasPlayed, playing);
  const reached = hasPlayed ? Math.max(0, Math.round((currentTime / duration) * levels.length)) : levels.length;
  const scale = window.devicePixelRatio;

  useEffect(() => {
    handlers.current = { onDrag, onDragEnd };
  });

  useEffect(() => {
    const canvas = ref.current!;
    const observer = new ResizeObserver(() => setWidth(canvas.clientWidth));

    observer.observe(canvas);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    bars.current = levels.map((level) => new AnimatedBar(level));
  }, [levels]);

  useEffect(() => {
    bars.current.forEach((bar, index) => {
      if (index < reached) bar.animateTo(levels[index]);
      else if (!bar.isReset) bar.reset();
    });
  }, [levels, reached]);

  useEffect(() => {
    if (shownColors.current) fade.current = { from: shownColors.current, startedAt: performance.now() };
  }, [hasPlayed, playing]);

  useEffect(() => {
    let frame = 0;
    const target = { track, played, waiting };

    const draw = (now: number) => {
      const canvas = ref.current;
      const context = canvas?.getContext('2d');

      if (!canvas || !context) return;

      const fadePart = fade.current ? Math.min((now - fade.current.startedAt) / FADE_MS, 1) : 1;
      const colors =
        fade.current && fadePart < 1 ? mixColors(fade.current.from, target, Math.max(fadePart, 0)) : target;

      if (fadePart === 1) fade.current = null;

      shownColors.current = colors;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.beginPath();
      levels.forEach((level, index) => addBar(context, { index, level, height: HEIGHT, scale, hasMinimum: true }));
      context.fillStyle = colors.track;
      context.fill();

      bars.current.forEach((bar, index) => {
        context.beginPath();
        addBar(context, {
          index,
          level: bar.isReset ? bar.getLevel(now) : Math.max(bar.getLevel(now), levels[index] - 0.1),
          height: HEIGHT,
          scale,
          hasMinimum: !bar.isReset,
        });
        context.fillStyle = bar.isReset ? colors.waiting : colors.played;
        context.fill();
      });

      if (fade.current || bars.current.some((bar) => bar.isAnimating)) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, [levels, played, reached, scale, track, waiting, width]);

  const seek = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();

    handlers.current.onDrag(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)));
  };

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (event: globalThis.MouseEvent) => seek(event.clientX);

    const handleUp = () => {
      handlers.current.onDragEnd();
      setDragging(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragging]);

  const handleMouseDown = (event: MouseEvent) => {
    event.preventDefault();
    setDragging(true);
    onDragStart();
    seek(event.clientX);
  };

  return (
    <canvas
      ref={ref}
      className={styles.waveform}
      style={{ width: getWaveformWidth(duration) }}
      width={(width ?? 0) * scale}
      height={HEIGHT * scale}
      onMouseDown={handleMouseDown}
    />
  );
};
