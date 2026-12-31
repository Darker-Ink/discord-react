import { SECOND } from '@core/constants';

/** Browsers slow timers down in the background. Then a message that arrives is what sends the heartbeat. */
const LATE = 5 * SECOND;

interface HeartbeatOptions {
  interval: number;
  beat: () => void;

  /** The last heartbeat was never answered. */
  onTimeout: () => void;
}

export const createHeartbeat = ({ interval, beat, onTimeout }: HeartbeatOptions) => {
  let timer: ReturnType<typeof setTimeout>;
  let checkTimer: ReturnType<typeof setTimeout> | undefined;
  let isAcknowledged = true;
  let lastBeat: number | null = null;

  const send = () => {
    lastBeat = Date.now();
    beat();
  };

  const run = () => {
    // A check has its own, shorter wait.
    if (!isAcknowledged && checkTimer === undefined) {
      onTimeout();

      return;
    }

    isAcknowledged = false;
    send();
    timer = setTimeout(run, interval);
  };

  const endCheck = () => {
    clearTimeout(checkTimer);
    checkTimer = undefined;
  };

  // Discord asks for a random first wait, so not every client beats at once after an outage.
  timer = setTimeout(run, interval * Math.random());

  return {
    acknowledge: () => {
      isAcknowledged = true;
      endCheck();
    },

    /** When Discord asks for one. The next is a whole interval later. */
    beatNow: () => {
      clearTimeout(timer);
      send();
      timer = setTimeout(run, interval);
    },

    /** Call it for everything that arrives. */
    beatIfLate: () => {
      if (lastBeat !== null && Date.now() - lastBeat > interval + LATE) {
        send();
      }
    },

    /** Finds out if the connection still works, without waiting for the next heartbeat. */
    check: (timeout: number) => {
      endCheck();
      isAcknowledged = false;
      send();
      checkTimer = setTimeout(onTimeout, timeout);
    },

    stop: () => {
      clearTimeout(timer);
      endCheck();
    },
  };
};
