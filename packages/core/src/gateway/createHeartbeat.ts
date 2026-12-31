interface HeartbeatOptions {
  interval: number;
  beat: () => void;

  /** The last heartbeat was never answered. */
  onTimeout: () => void;
}

export const createHeartbeat = ({ interval, beat, onTimeout }: HeartbeatOptions) => {
  let timer: ReturnType<typeof setTimeout>;
  let isAcknowledged = true;

  const run = () => {
    if (!isAcknowledged) {
      onTimeout();

      return;
    }

    isAcknowledged = false;
    beat();
    timer = setTimeout(run, interval);
  };

  // Discord asks for a random first wait, so not every client beats at once after an outage.
  timer = setTimeout(run, interval * Math.random());

  return {
    acknowledge: () => {
      isAcknowledged = true;
    },

    stop: () => clearTimeout(timer),
  };
};
