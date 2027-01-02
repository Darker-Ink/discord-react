export const BAR_WIDTH = 2;
const BAR_GAP = 4;
export const BAR_STEP = BAR_WIDTH + BAR_GAP;

const EMPTY = [0, 0, 0, 0, 0];

const MIN_WIDTH = 40;
const MAX_WIDTH = 294;
const MIN_SECONDS = 0.5;
const MAX_SECONDS = 45;

/** The longer the message, the wider the waveform, in whole bars. */
export const getWaveformWidth = (seconds: number) => {
  const part = (Math.min(Math.max(seconds, MIN_SECONDS), MAX_SECONDS) - MIN_SECONDS) / (MAX_SECONDS - MIN_SECONDS);
  const width = part * (MAX_WIDTH - MIN_WIDTH) + MIN_WIDTH;

  return BAR_STEP * Math.floor((width + BAR_GAP) / BAR_STEP) - BAR_GAP;
};

export const countBars = (width: number) => Math.floor((width + BAR_GAP) / BAR_STEP);

/** Base64 to levels from 0 to 1. */
export const decodeWaveform = (waveform: string | undefined) => {
  if (waveform == null) return [];

  try {
    return Array.from(atob(waveform), (character) => character.charCodeAt(0) / 255);
  } catch {
    return [];
  }
};

/** One level per bar: averages when there are too many levels, silence at the end when there are too few. */
export const fitLevels = (levels: number[], bars: number | undefined) => {
  if (bars == null) return EMPTY;
  if (levels.length <= bars) return [...levels, ...Array<number>(bars - levels.length).fill(0)];

  const step = levels.length / bars;
  let from = 0;

  return Array.from({ length: bars }, (_, index) => {
    const to = Math.round((index + 1) * step);
    const part = levels.slice(from, to);

    from = to;

    return part.reduce((sum, level) => sum + level, 0) / part.length;
  });
};

const easeOutQuint = (part: number) => (part - 1) ** 5 + 1;
const easeOutBack = (part: number, overshoot: number) =>
  (part - 1) ** 2 * ((overshoot + 1) * (part - 1) + overshoot) + 1;

const SHRINK_MS = 150;
const GROW_MS = 500;
const GROW_OVERSHOOT = 4;

/** The played part of a bar, which grows over the grey one as the sound gets there. */
export class AnimatedBar {
  private from = 0;
  private startedAt: number | null = null;

  constructor(
    private level: number,
    public isReset = false,
  ) {}

  get isAnimating() {
    return this.startedAt != null;
  }

  getLevel(now: number) {
    if (this.startedAt == null) return this.level;

    const isShrinking = this.level < this.from;
    const part = (now - this.startedAt) / (isShrinking ? SHRINK_MS : GROW_MS);

    if (part > 1) {
      this.startedAt = null;

      return this.level;
    }

    const eased = isShrinking ? easeOutQuint(part) : easeOutBack(part, GROW_OVERSHOOT);

    return this.from + (this.level - this.from) * eased;
  }

  animateTo(level: number) {
    this.isReset = false;

    if (level === this.level) return;

    this.from = this.level;
    this.startedAt = performance.now();
    this.level = level;
  }

  reset() {
    this.animateTo(0);
    this.isReset = true;
  }
}

interface BarOptions {
  index: number;
  level: number;
  height: number;
  scale: number;
  hasMinimum: boolean;
}

/** Adds a bar with round ends to the path. */
export const addBar = (context: CanvasRenderingContext2D, { index, level, height, scale, hasMinimum }: BarOptions) => {
  const barHeight = hasMinimum ? 22 * level + 2 : 24 * level;

  if (barHeight <= 0) return;

  context.roundRect(
    index * BAR_STEP * scale,
    (height / 2 - barHeight / 2) * scale,
    BAR_WIDTH * scale,
    barHeight * scale,
    (BAR_WIDTH / 2) * scale,
  );
};
