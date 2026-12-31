import type { Mutable } from '@core/types';

/** `duration` is in seconds, null mutes until it's turned back on. */
export const createMute = (muted: boolean, duration: number | null): Required<Mutable> => {
  if (!muted || duration === null) {
    return { muted, mute_config: null };
  }

  const end = new Date(Date.now() + duration * 1000);

  return { muted, mute_config: { end_time: end.toISOString(), selected_time_window: duration } };
};
