import { batch } from '@core/lib';

/** About three frames, the time that Discord's client takes. */
const INTERVAL = 50;

/** Waiting with these would make starting or joining a call slower. */
const URGENT = new Set(['READY', 'INITIAL_GUILD', 'RESUMED', 'VOICE_SERVER_UPDATE', 'STREAM_SERVER_UPDATE']);

/**
 * Keeps arriving events for a moment and handles them together. Busy accounts get hundreds in a second, and showing
 * something new after each of them is more than a computer can do.
 */
export const createEventQueue = () => {
  let waiting: (() => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    const events = waiting;

    clearTimeout(timer);
    timer = undefined;
    waiting = [];
    batch(() => events.forEach((handle) => handle()));
  };

  return {
    add: (name: string, handle: () => void) => {
      waiting.push(handle);

      if (URGENT.has(name)) {
        flush();
      } else {
        timer ??= setTimeout(flush, INTERVAL);
      }
    },

    /** Forgets what wasn't handled yet, for when the account is gone. */
    clear: () => {
      clearTimeout(timer);
      timer = undefined;
      waiting = [];
    },
  };
};
