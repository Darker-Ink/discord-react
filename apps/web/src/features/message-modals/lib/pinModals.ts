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

  /** What to say about codes without a text of their own. */
  message: string;
}

const describePinError = ({ channel, code, message }: PinFailedProps) => {
  const known = code === undefined ? undefined : ERRORS[code];

  if (known) {
    return { title: intl.string(known.title), subtitle: intl.string(known.subtitle) };
  }

  const title = intl.string(t.PIN_MESSAGE_TOO_MANY_TITLE);

  if (code !== RESTJSONErrorCodes.MaximumNumberOfPinsReachedForTheChannel) {
    return { title, subtitle: message };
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
