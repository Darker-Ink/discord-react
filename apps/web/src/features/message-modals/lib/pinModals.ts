import { MaxCount, ErrorCode } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { defineAlert, defineConfirm } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { isDirectMessage } from './messages';

const ERRORS: Partial<Record<number, { title: PlainMessage; subtitle: PlainMessage }>> = {
  [ErrorCode.MissingAccess]: {
    title: t.PIN_MESSAGE_INVALID_ACCESS_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_ACCESS_BODY,
  },

  [ErrorCode.MessageFromOtherChannel]: {
    title: t.PIN_MESSAGE_INVALID_PIN_MESSAGE_CHANNEL_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_PIN_MESSAGE_CHANNEL_BODY,
  },

  [ErrorCode.ThreadArchived]: {
    title: t.PIN_MESSAGE_INVALID_THREAD_ARCHIVE_STATE_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_THREAD_ARCHIVE_STATE_BODY,
  },

  [ErrorCode.SystemMessage]: {
    title: t.PIN_MESSAGE_INVALID_ACTION_SYSTEM_MESSAGE_TITLE,
    subtitle: t.PIN_MESSAGE_INVALID_ACTION_SYSTEM_MESSAGE_BODY,
  },

  [ErrorCode.UnknownMessage]: {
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

  if (code !== ErrorCode.TooManyPins) {
    return { title, subtitle: message };
  }

  return {
    title,
    subtitle: isDirectMessage(channel.type)
      ? intl.formatToPlainString(t.PIN_MESSAGE_TOO_MANY_BODY_PRIVATE_CHANNEL, { maxPins: MaxCount.Pins })
      : intl.formatToPlainString(t.PIN_MESSAGE_TOO_MANY_BODY, {
          maxPins: MaxCount.Pins,
          channelName: channel.name ?? '',
        }),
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
