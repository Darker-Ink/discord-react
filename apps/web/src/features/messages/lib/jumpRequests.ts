/** By channel. Only its open list of messages has one. */
const handlers = new Map<string, () => void>();

/** Lets what's outside of the messages scroll to the first one. Returns what to call when the list is gone. */
export const handleJumpToTop = (channelId: string, handler: () => void) => {
  handlers.set(channelId, handler);

  return () => {
    if (handlers.get(channelId) === handler) {
      handlers.delete(channelId);
    }
  };
};

export const jumpToTop = (channelId: string) => handlers.get(channelId)?.();
