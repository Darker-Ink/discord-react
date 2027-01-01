type Listener = (...args: unknown[]) => void;

/**
 * Makes one of the page's functions safe to hand to the module. An error in it would end the whole window. The module's
 * bytes come as a buffer, which the page can't look into.
 */
export const toListener = (listener: Listener): Listener => {
  return (...args) => {
    try {
      listener(...args.map((value) => (value instanceof ArrayBuffer ? new Uint8Array(value) : value)));
    } catch (error) {
      console.error(error);
    }
  };
};
