import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { isDirectMessage } from './messages';

const MAX_PINS = 250;

const GENERIC_ERROR = { title: 'Error', subtitle: 'An error occurred, please try again.' };

const ERRORS: Partial<Record<number, typeof GENERIC_ERROR>> = {
  [RESTJSONErrorCodes.MissingAccess]: {
    title: 'No Access',
    subtitle: 'You do not have permission to pin messages in this channel.',
  },

  [RESTJSONErrorCodes.MessageCanOnlyBePinnedInTheChannelItWasSentIn]: {
    title: 'Invalid Channel Type',
    subtitle: 'This message cannot be pinned in this channel.',
  },

  [RESTJSONErrorCodes.InvalidActionOnArchivedThread]: {
    title: 'Invalid Thread Archive State',
    subtitle: 'This message cannot be pinned in an archived thread.',
  },

  [RESTJSONErrorCodes.CannotExecuteActionOnSystemMessage]: {
    title: 'Invalid Message Type',
    subtitle: 'This message is a system message and cannot be pinned.',
  },

  [RESTJSONErrorCodes.UnknownMessage]: {
    title: 'Unknown Message',
    subtitle: 'The message you are trying to pin does not exist.',
  },
};

interface PinFailedProps {
  channel: ChannelSummary;

  /** The API's error code. */
  code?: number;

  /** What the API said about it. */
  message?: string;
}

const describePinError = ({ channel, code, message }: PinFailedProps) => {
  if (code === undefined) {
    return GENERIC_ERROR;
  }

  if (code !== RESTJSONErrorCodes.MaximumNumberOfPinsReachedForTheChannel) {
    return ERRORS[code] ?? { title: 'The Pin Broke', subtitle: message ?? GENERIC_ERROR.subtitle };
  }

  const place = isDirectMessage(channel.type) ? 'this channel' : `channel #${channel.name}`;

  return {
    title: 'The Pin Broke',
    subtitle: `Discord is unable to pin that message. You may have hit the limit of ${MAX_PINS} pins in ${place}.`,
  };
};

export const pinModals = {
  pinFailed: defineAlert(describePinError),

  unpinFailed: defineConfirm(({ onRetry }: { onRetry: () => void }) => ({
    title: 'The Pin Is Stuck!',
    subtitle: 'Discord failed to unpin that message for some reason. Sorry about that.',
    confirmText: 'Try Again',
    variant: 'primary',
    onConfirm: onRetry,
  })),
};
