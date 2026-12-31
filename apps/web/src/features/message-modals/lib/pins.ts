import { APIError } from '@discord-react/core';
import type { ChannelSummary } from '@/shared/lib/channels';
import { pinMessage, unpinMessage } from './actions';
import type { MessageReference } from './messages';
import { pinModals } from './pinModals';

/** Pins it, and says what went wrong if it doesn't work. */
export const pinOrExplain = async (message: MessageReference, channel: ChannelSummary) => {
  try {
    await pinMessage(message);
  } catch (error) {
    const { code, body } = error instanceof APIError ? error : { code: undefined, body: undefined };

    await pinModals.pinFailed.open({ channel, code, message: body?.message });
  }
};

/** Unpins it, and offers to try again if it doesn't work. */
export const unpinOrExplain = async (message: MessageReference) => {
  try {
    await unpinMessage(message);
  } catch {
    await pinModals.unpinFailed.open({ onRetry: () => void unpinOrExplain(message) });
  }
};
