import { useSyncExternalStore } from 'react';

export const PLAYBACK_RATES = [0.75, 1, 1.5, 2];

const RATE_KEY = 'voice-message-playback-rate';
const MAX_POSITIONS = 25;

const readRate = () => {
  try {
    const rate = Number(localStorage.getItem(RATE_KEY));

    return PLAYBACK_RATES.includes(rate) ? rate : 1;
  } catch {
    return 1;
  }
};

let rate: number | undefined;

const listeners = new Set<() => void>();
const positions = new Map<string, number>();

const getRate = () => (rate ??= readRate());

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/** One speed for all voice messages, kept on the device. */
export const usePlaybackRate = () => useSyncExternalStore(subscribe, getRate, () => 1);

export const nextPlaybackRate = () => {
  rate = PLAYBACK_RATES[(PLAYBACK_RATES.indexOf(getRate()) + 1) % PLAYBACK_RATES.length];

  try {
    localStorage.setItem(RATE_KEY, String(rate));
  } catch {
    // Without storage the speed lasts until the reload.
  }

  listeners.forEach((listener) => listener());
};

/** Where a voice message was left, so that it goes on there after its row was scrolled away. */
export const getPlaybackPosition = (src: string) => positions.get(src) ?? 0;

export const savePlaybackPosition = (src: string, position: number) => {
  positions.delete(src);

  if (position > 0) positions.set(src, position);

  if (positions.size > MAX_POSITIONS) positions.delete(positions.keys().next().value!);
};

const playing = new Set<(src: string) => void>();

/** Calls back when another voice message starts: only one plays at a time. */
export const onOtherPlayback = (src: string, stop: () => void) => {
  const handleStart = (started: string) => {
    if (started !== src) stop();
  };

  playing.forEach((handle) => handle(src));
  playing.add(handleStart);

  return () => {
    playing.delete(handleStart);
  };
};
