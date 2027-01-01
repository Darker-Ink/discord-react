import { MessageFlags } from '@core/constants';
import type { Message } from '@core/types';

/** Messages that only the user has: ones that aren't sent, and ones that an app only showed to them. */
export const isLocalMessage = ({ sendState, flags = 0 }: Pick<Message, 'sendState' | 'flags'>) => {
  return sendState !== undefined || (flags & MessageFlags.Ephemeral) !== 0;
};
