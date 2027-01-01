import { Routes, SECOND } from '@core/constants';
import { TYPING_DURATION } from '@core/stores';
import type { ActionContext } from './context';

/** Short messages are sent before this, so nobody has to know that the user is typing. */
const FIRST_DELAY = 1.5 * SECOND;

/** Others stop showing it after 10 seconds, so this keeps it going. */
const INTERVAL = 0.8 * TYPING_DURATION;

/** With this many others it says that several people are typing, and one more makes no difference. */
const MANY_PEOPLE = 5;

interface Cooldowns {
  message_send_cooldown_ms?: number;
  thread_create_cooldown_ms?: number;
}

export const createTypingActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** The user types in one channel at a time. */
  let current: { channelId: string; startedAt: number; timer: ReturnType<typeof setTimeout> } | null = null;

  const stop = () => {
    clearTimeout(current?.timer);
    current = null;
  };

  const startSlowmode = (channelId: string, kind: 'message' | 'thread', milliseconds = 0) => {
    if (milliseconds > 0) {
      dispatcher.dispatch('SLOWMODE_CHANGE', { channelId, kind, until: Date.now() + milliseconds });
    }
  };

  const send = async (channelId: string) => {
    if (Object.keys(stores.typing.getState().typing[channelId] ?? {}).length > MANY_PEOPLE) {
      return;
    }

    // In channels with slow mode, Discord says how long it still is.
    const cooldowns = await rest.post<Cooldowns | undefined>(Routes.channels.typing(channelId)).catch(() => undefined);

    startSlowmode(channelId, 'message', cooldowns?.message_send_cooldown_ms);
    startSlowmode(channelId, 'thread', cooldowns?.thread_create_cooldown_ms);
  };

  /** Each event says that someone is still typing, and none says that they stopped. */
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  dispatcher.subscribe('TYPING_START', ({ channel_id: channelId, user_id: userId }) => {
    const key = `${channelId}:${userId}`;

    const expire = () => {
      timers.delete(key);
      dispatcher.dispatch('TYPING_STOP', { channelId, userId });
    };

    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(expire, TYPING_DURATION));
  });

  dispatcher.subscribe('LOGOUT', () => {
    stop();
    timers.forEach(clearTimeout);
    timers.clear();
  });

  return {
    /** Call it for every change of the input. */
    startTyping: (channelId: string) => {
      if (current?.channelId === channelId && Date.now() - current.startedAt < INTERVAL) {
        return;
      }

      stop();
      current = { channelId, startedAt: Date.now(), timer: setTimeout(() => void send(channelId), FIRST_DELAY) };
    },

    /** Call it when the input is empty, or when a message is sent, so typing the next one shows again. */
    stopTyping: (channelId: string) => {
      if (current?.channelId === channelId) {
        stop();
      }
    },
  };
};
