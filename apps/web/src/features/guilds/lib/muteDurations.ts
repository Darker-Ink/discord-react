import { t, type PlainMessage } from '@discord-react/intl';
import type { MuteConfig } from './notificationSettings';

/** Until it's turned back on. */
const ALWAYS = -1;

const createDuration = (id: string, label: PlainMessage, minutes: number) => ({ id, label, value: minutes * 60 });

export const MUTE_DURATIONS = [
  createDuration('15-minutes', t.MUTE_DURATION_15_MINUTES, 15),
  createDuration('1-hour', t.MUTE_DURATION_1_HOUR, 60),
  createDuration('3-hours', t.MUTE_DURATION_3_HOURS, 3 * 60),
  createDuration('8-hours', t.MUTE_DURATION_8_HOURS, 8 * 60),
  createDuration('24-hours', t.MUTE_DURATION_24_HOURS, 24 * 60),
  { id: 'always', label: t.MUTE_DURATION_ALWAYS, value: ALWAYS },
];

/** Seconds, or `ALWAYS`. */
export const getMuteDuration = (config?: MuteConfig | null) => config?.selected_time_window ?? ALWAYS;

export const createMuteConfig = (seconds: number): MuteConfig => ({
  selected_time_window: seconds,
  end_time: seconds === ALWAYS ? null : new Date(Date.now() + seconds * 1000).toISOString(),
});
