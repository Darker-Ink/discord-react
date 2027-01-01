export type MessageSize = 'small' | 'medium' | 'large';

/** How much room a message has in a tile of this width, in pixels. */
export const getMessageSize = (width: number): MessageSize => {
  return width < 400 ? 'small' : width < 1000 ? 'medium' : 'large';
};
