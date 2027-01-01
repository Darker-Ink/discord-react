/** Returns a function that runs `update` once after everything that's happening now, however often it's called. */
export const createScheduler = (update: () => void) => {
  let isScheduled = false;

  return () => {
    if (isScheduled) {
      return;
    }

    isScheduled = true;

    queueMicrotask(() => {
      isScheduled = false;
      update();
    });
  };
};
