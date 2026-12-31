import { MINUTE, SECOND } from '@core/constants';
import type { ActionContext } from './context';

const IDLE_AFTER = 10 * MINUTE;
const CHECK_INTERVAL = 30 * SECOND;

/** Moving the wheel gives many events. */
const REPORT_INTERVAL = SECOND / 2;

/** In seconds, when the user didn't choose. */
const DEFAULT_AFK_TIMEOUT = 60;

const ACTIVITY_EVENTS = ['mouseup', 'wheel', 'keypress', 'focus'];

/** Notices when the user stops using the client. */
export const createIdleActions = ({ dispatcher, stores }: ActionContext) => {
  let lastActive = Date.now();

  /** The computer sleeps or is locked. */
  let isAway = false;

  /** After that they're only back once they do something. */
  let isWaitingForActivity = false;

  let timer: ReturnType<typeof setInterval> | undefined;

  const getAfkDelay = () => {
    const seconds = stores.userSettings.getState().settings?.voiceAndVideo?.afkTimeout?.value ?? DEFAULT_AFK_TIMEOUT;

    return Math.min(seconds * SECOND, IDLE_AFTER);
  };

  const check = () => {
    const { idleSince, isAfk: wasAfk } = stores.idle.getState();
    const afkDelay = getAfkDelay();
    const inactiveFor = Date.now() - lastActive;
    const isIdle = isAway || inactiveFor > IDLE_AFTER;
    const isAfk = isAway || isWaitingForActivity || afkDelay === 0 || inactiveFor > afkDelay;

    if (isIdle !== (idleSince !== null)) {
      dispatcher.dispatch('IDLE_CHANGE', { idleSince: isIdle ? lastActive : null });
    }

    if (isAfk !== wasAfk) {
      dispatcher.dispatch('AFK_CHANGE', { isAfk });
    }
  };

  const reportActivity = () => {
    lastActive = Date.now();
    isWaitingForActivity = false;

    if (timer !== undefined) {
      check();
    }
  };

  for (const name of ACTIVITY_EVENTS) {
    globalThis.addEventListener?.(name, () => {
      if (Date.now() - lastActive > REPORT_INTERVAL) {
        reportActivity();
      }
    });
  }

  const stop = () => {
    clearInterval(timer);
    timer = undefined;
  };

  dispatcher.subscribe('READY', () => {
    stop();
    timer = setInterval(check, CHECK_INTERVAL);
    check();
  });

  dispatcher.subscribe('LOGOUT', stop);

  return {
    /** The client notices clicks, keys and scrolling in its window by itself. Call it for anything else, like talking. */
    reportActivity,

    /** For the desktop app: how long nobody used the computer, in milliseconds, whatever window they were in. */
    reportSystemIdle: (duration: number) => {
      const active = Date.now() - duration;

      if (active > lastActive) {
        lastActive = active;
        isWaitingForActivity = false;
      }

      check();
    },

    /** For the desktop app: the computer goes to sleep or is locked, or is back. */
    setAway: (away: boolean) => {
      isAway = away;
      isWaitingForActivity ||= away;
      check();
    },
  };
};
