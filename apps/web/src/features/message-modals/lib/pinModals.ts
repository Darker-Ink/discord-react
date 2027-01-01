import { intl, t } from '@discord-react/intl';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { isDirectMessage } from './messages';

const MAX_PINS = 250;

const ERRORS: Partial<Record<number, { title: string; subtitle: string }>> = {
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
  const genericError = intl.string(t.ERROR_OCCURRED_TRY_AGAIN);

  if (code === undefined) {
    return { title: intl.string(t.ERROR), subtitle: genericError };
  }

  const title = intl.string(t.PIN_MESSAGE_TOO_MANY_TITLE);

  if (code !== RESTJSONErrorCodes.MaximumNumberOfPinsReachedForTheChannel) {
    return ERRORS[code] ?? { title, subtitle: message ?? genericError };
  }

  return {
    title,
    subtitle: isDirectMessage(channel.type)
      ? intl.formatToPlainString(t.PIN_MESSAGE_TOO_MANY_BODY_PRIVATE_CHANNEL, { maxPins: MAX_PINS })
      : intl.formatToPlainString(t.PIN_MESSAGE_TOO_MANY_BODY, { maxPins: MAX_PINS, channelName: channel.name ?? '' }),
  };
};

export const pinModals = {
  pinFailed: defineAlert((props: PinFailedProps) => ({ ...describePinError(props), size: 'sm' })),

  unpinFailed: defineConfirm(({ onRetry }: { onRetry: () => void }) => ({
    title: intl.string(t.UNPIN_MESSAGE_FAILED_TITLE),
    subtitle: intl.string(t.UNPIN_MESSAGE_FAILED_BODY),
    size: 'sm',
    confirmText: intl.string(t.TRY_AGAIN),
    variant: 'primary',
    onConfirm: onRetry,
  })),
};
