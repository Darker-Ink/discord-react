/** Scrolls the messages of each channel on the screen to the newest one. */
const lists = new Map<string, () => void>();

/** Gives back what to call when the list is gone. */
export const registerListEnd = (channelId: string, goToEnd: () => void) => {
  lists.set(channelId, goToEnd);

  return () => {
    if (lists.get(channelId) === goToEnd) {
      lists.delete(channelId);
    }
  };
};

export const goToListEnd = (channelId: string) => lists.get(channelId)?.();
