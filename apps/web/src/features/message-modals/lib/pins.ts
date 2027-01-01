import { APIError } from '@discord/core';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { MessageReference } from '@discord/core';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { pinModals } from './pinModals';

/** Pins it, and says what went wrong if it doesn't work. */
export const pinOrExplain = async (message: MessageReference, channel: ChannelSummary) => {
  try {
    await client.messages.pin(message);
  } catch (error) {
    const code = error instanceof APIError ? error.code : undefined;

    await pinModals.pinFailed.open({ channel, code, message: errorMessage(error) });
  }
};

/** Unpins it, and offers to try again if it doesn't work. */
export const unpinOrExplain = async (message: MessageReference) => {
  try {
    await client.messages.unpin(message);
  } catch {
    await pinModals.unpinFailed.open({ onRetry: () => void unpinOrExplain(message) });
  }
};
