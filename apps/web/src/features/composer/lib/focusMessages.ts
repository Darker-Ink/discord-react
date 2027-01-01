/** Moves the focus from the input to the last message of each list that's on the screen. */
const lists = new Map<string, () => void>();

/** Gives back what to call when the list is gone. */
export const registerMessageFocus = (channelId: string, focusLast: () => void) => {
  lists.set(channelId, focusLast);

  return () => {
    if (lists.get(channelId) === focusLast) {
      lists.delete(channelId);
    }
  };
};

export const focusMessages = (channelId: string) => lists.get(channelId)?.();
