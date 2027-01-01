import type { Sticker } from '@discord/core';

/** What the user picked from what `/gif` or `/sticker` found. */
export interface PickedFind {
  content: string;
  sticker?: Sticker;

  /** It only goes into the input, to send it with other text. */
  isInsert?: boolean;
}
