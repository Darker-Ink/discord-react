import { SECOND } from '@core/constants';

/** After this long without a word, others get fewer pictures of the user's camera. */
const QUIET_AFTER = 15 * SECOND;

/** Finds out when the user didn't speak for a while. `onChange` is for when that changes. */
export const createQuietTracker = (onChange: () => void) => {
  let isQuiet = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const set = (next: boolean) => {
    isQuiet = next;
    onChange();
  };

  return {
    isQuiet: () => isQuiet,

    setSpeaking: (isSpeaking: boolean) => {
      clearTimeout(timer);

      if (isQuiet && isSpeaking) {
        set(false);
      } else if (!isSpeaking && !isQuiet) {
        timer = setTimeout(() => set(true), QUIET_AFTER);
      }
    },

    stop: () => clearTimeout(timer),
  };
};
