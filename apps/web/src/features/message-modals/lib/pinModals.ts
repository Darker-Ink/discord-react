import { intl, t, type PlainMessage } from '@discord/i18n';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { isDirectMessage } from './messages';

const MAX_PINS = 250;

const ERRORS: Partial<Record<number, { title: PlainMessage; subtitle: PlainMessage }>> = {
  [RESTJSONErrorCodes.MissingAccess]: {
    title: t.PIN_MESSAGE_INVALID_ACCESS_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_ACCESS_BODY,
  },

  [RESTJSONErrorCodes.MessageCanOnlyBePinnedInTheChannelItWasSentIn]: {
    title: t.PIN_MESSAGE_INVALID_PIN_MESSAGE_CHANNEL_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_PIN_MESSAGE_CHANNEL_BODY,
  },

  [RESTJSONErrorCodes.InvalidActionOnArchivedThread]: {
    title: t.PIN_MESSAGE_INVALID_THREAD_ARCHIVE_STATE_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_THREAD_ARCHIVE_STATE_BODY,
  },

  [RESTJSONErrorCodes.CannotExecuteActionOnSystemMessage]: {
    title: t.PIN_MESSAGE_INVALID_ACTION_SYSTEM_MESSAGE_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_ACTION_SYSTEM_MESSAGE_BODY,
  },

  [RESTJSONErrorCodes.UnknownMessage]: {
    title: t.PIN_MESSAGE_UNKNOWN_MESSAGE_TITLE,
    subtitle: t.PIN_MESSAGE_UNKNOWN_MESSAGE_BODY,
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
    const error = ERRORS[code];

    return error
      ? { title: intl.string(error.title), subtitle: intl.string(error.subtitle) }
      : { title, subtitle: message ?? genericError };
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
