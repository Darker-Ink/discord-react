import type { MuteConfig } from './notificationSettings';

/** Until it's turned back on. */
const ALWAYS = -1;

const createDuration = (label: string, minutes: number) => ({ id: label, label, value: minutes * 60 });

export const MUTE_DURATIONS = [
  createDuration('For 15 Minutes', 15),
  createDuration('For 1 Hour', 60),
  createDuration('For 3 Hours', 3 * 60),
  createDuration('For 8 Hours', 8 * 60),
  createDuration('For 24 Hours', 24 * 60),
  { id: 'always', label: 'Until I turn it back on', value: ALWAYS },
];

/** Seconds, or `ALWAYS`. */
export const getMuteDuration = (config?: MuteConfig | null) => config?.selected_time_window ?? ALWAYS;

export const createMuteConfig = (seconds: number): MuteConfig => ({
  selected_time_window: seconds,
  end_time: seconds === ALWAYS ? null : new Date(Date.now() + seconds * 1000).toISOString(),
});
