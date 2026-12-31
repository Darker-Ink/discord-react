export interface SavedPosition {
  messageId: string;

  /** How far the message is from the top of the view. */
  offset: number;
}

/** Where each channel was scrolled to when the user left it, unless it was at the end. */
const positions = new Map<string, SavedPosition>();

export const getSavedPosition = (channelId: string) => positions.get(channelId);

export const savePosition = (channelId: string, position: SavedPosition | null) => {
  if (position) {
    positions.set(channelId, position);
  } else {
    positions.delete(channelId);
  }
};
