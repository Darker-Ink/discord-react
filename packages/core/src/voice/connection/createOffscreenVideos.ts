import { MINUTE, SECOND } from '@core/constants';

/** How long someone's video still comes after it isn't shown anymore, in case the user scrolls back. */
const TIMEOUTS = { call: 30 * SECOND, stage: 2 * MINUTE };

/** Only this many videos that aren't shown still come. */
const MAX_KEPT = 3;

/** Finds the videos that don't have to be sent, because nobody looks at them. `onExpire` is for when there are more. */
export const createOffscreenVideos = (isStage: () => boolean, onExpire: () => void) => {
  /** When they disappeared. */
  let hiddenSince = new Map<string, number>();

  let timer: ReturnType<typeof setTimeout> | undefined;

  return {
    /** Returns the users whose videos can stop. */
    update: (userIds: string[], isShown: (userId: string) => boolean): ReadonlySet<string> => {
      const now = Date.now();
      const timeout = isStage() ? TIMEOUTS.stage : TIMEOUTS.call;
      const hidden = userIds.filter((userId) => !isShown(userId));

      hiddenSince = new Map(hidden.map((userId) => [userId, hiddenSince.get(userId) ?? now]));
      clearTimeout(timer);

      const kept = [...hiddenSince]
        .filter(([, since]) => now - since < timeout)
        .sort(([, a], [, b]) => b - a)
        .slice(0, MAX_KEPT);

      if (kept.length > 0) {
        const [, oldest] = kept[kept.length - 1];

        timer = setTimeout(onExpire, oldest + timeout - now);
      }

      const keptIds = new Set(kept.map(([userId]) => userId));

      return new Set(hidden.filter((userId) => !keptIds.has(userId)));
    },

    stop: () => {
      clearTimeout(timer);
      hiddenSince.clear();
    },
  };
};
