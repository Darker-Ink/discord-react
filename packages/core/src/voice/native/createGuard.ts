/** What the module says can come after nobody wants to hear it anymore. Functions in here do nothing after `stop`. */
export const createGuard = () => {
  let isStopped = false;

  return {
    guard:
      <Args extends unknown[]>(run: (...args: Args) => void) =>
      (...args: Args) => {
        if (!isStopped) {
          run(...args);
        }
      },

    isStopped: () => isStopped,

    stop: () => {
      isStopped = true;
    },
  };
};
