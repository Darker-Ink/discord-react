interface Job {
  id: string;

  /** Must not reject. */
  run: (signal: AbortSignal) => Promise<void>;

  /** When a message before it failed. Without it, the job runs anyway. */
  onDrop?: () => void;
}

/** Runs what's added for a channel one after the other, so messages arrive in the order they were sent. */
export const createSendQueue = () => {
  const waiting = new Map<string, Job[]>();
  const running = new Map<string, { id: string; controller: AbortController }>();

  const runNext = async (channelId: string) => {
    const [job, ...others] = running.has(channelId) ? [] : (waiting.get(channelId) ?? []);

    if (!job) {
      return;
    }

    waiting.set(channelId, others);

    const controller = new AbortController();

    running.set(channelId, { id: job.id, controller });
    await job.run(controller.signal);
    running.delete(channelId);

    void runNext(channelId);
  };

  return {
    add: (channelId: string, job: Job) => {
      waiting.set(channelId, [...(waiting.get(channelId) ?? []), job]);
      void runNext(channelId);
    },

    /** Stops the request when it's on its way. */
    cancel: (channelId: string, id: string) => {
      const current = running.get(channelId);

      if (current?.id === id) {
        current.controller.abort();
      }

      waiting.set(
        channelId,
        (waiting.get(channelId) ?? []).filter((job) => job.id !== id),
      );
    },

    /** How many wait in all channels. */
    getSize: () => [...waiting.values()].reduce((size, jobs) => size + jobs.length, 0),

    clear: () => {
      waiting.clear();
      running.forEach(({ controller }) => controller.abort());
    },

    /** What the user wrote after a message that failed would make no sense without it. */
    drop: (channelId: string) => {
      const jobs = waiting.get(channelId) ?? [];

      waiting.set(
        channelId,
        jobs.filter(({ onDrop }) => !onDrop),
      );

      jobs.forEach(({ onDrop }) => onDrop?.());
    },
  };
};

export type SendQueue = ReturnType<typeof createSendQueue>;
