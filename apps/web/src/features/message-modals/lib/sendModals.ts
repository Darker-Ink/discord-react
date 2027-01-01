import { intl, t, type PlainMessage } from '@discord/i18n';
import { confirmations } from '@discord/settings';
import { defineAlert, defineConfirm, defineModal, type ModalOpener } from '@/features/modals';

interface MessageTooLongProps {
  maxLength: number;

  /** Sends the text as message.txt. */
  onUploadAsFile: () => void;
}

/**
 * The rest of the message is an ad for Nitro, in a paragraph of its own. Only as Markdown there's still something
 * between the two.
 */
const describeMaxLength = (maxLength: number) => {
  const text = intl.formatToMarkdownString(t.PREMIUM_MESSAGE_LENGTH_ROADBLOCK_MODAL_BODY, {
    maxLength,
    onLearnMore: undefined,
  });

  return text.split('\n\n')[0];
};

interface LimitProps {
  max: number;

  /** Opens the inbox on the right tab. */
  onManage?: () => void;
}

interface LimitText {
  title: PlainMessage;
  body: typeof t.FOR_LATER_TOO_MANY_BODY;
  manage: PlainMessage;
}

const FOR_LATER = { title: t.FOR_LATER_TOO_MANY_TITLE, manage: t.FOR_LATER_MANAGE_MESSAGES };

const defineLimit = ({ title, body, manage }: LimitText) =>
  defineConfirm(({ max, onManage }: LimitProps) => ({
    title: intl.string(title),
    subtitle: intl.formatToPlainString(body, { max }),
    size: 'sm',
    confirmText: intl.string(manage),
    cancelText: intl.string(t.OKAY),
    variant: 'primary',
    onConfirm: onManage,
  }));

const askNotSpam = defineModal(() =>
  import('@/features/message-modals/components/NotSpamModal').then((module) => module.NotSpamModal),
);

interface NotSpamProps {
  /** Says whether they want Discord to get the message. */
  onConfirm: (shouldForward: boolean) => void;
}

/** Without asking, Discord doesn't get the message. */
const notSpam: ModalOpener<NotSpamProps> = {
  open: async (props, options) => {
    if (confirmations.get('markAsNotSpam')) {
      return askNotSpam.open(props, options);
    }

    props.onConfirm(false);

    return null;
  },
};

export const sendModals = {
  messageTooLong: defineConfirm(({ maxLength, onUploadAsFile }: MessageTooLongProps) => ({
    title: intl.string(t.PREMIUM_MESSAGE_LENGTH_ROADBLOCK_MODAL_HEADER),
    subtitle: describeMaxLength(maxLength),
    confirmText: intl.string(t.PREMIUM_MESSAGE_LENGTH_UPSELL_MODAL_UPLOAD),
    variant: 'primary',
    onConfirm: onUploadAsFile,
  })),

  /** With Nitro, where there's no longer limit to have. */
  messageTooLongForNitro: defineAlert(({ length, maxLength }: { length: number; maxLength: number }) => ({
    title: intl.string(t.MESSAGE_TOO_LONG_HEADER),
    subtitle: intl.formatToPlainString(t.MESSAGE_TOO_LONG_BODY_TEXT, { currentLength: length, maxLength }),
    size: 'sm',
  })),

  sendingTooFast: defineAlert(() => ({
    title: intl.string(t.MESSAGE_RATE_LIMITED_HEADER),
    subtitle: intl.string(t.MESSAGE_RATE_LIMITED_BODY),
    size: 'sm',
    buttonText: intl.string(t.MESSAGE_RATE_LIMITED_BUTTON),
  })),

  searchTooLong: defineAlert(() => ({
    title: intl.string(t.SEARCH_FILTERS_MODAL_FILTER_TOO_LONG_ALERT_TITLE),
    subtitle: intl.string(t.SEARCH_FILTERS_MODAL_FILTER_TOO_LONG_ALERT_BODY),
    size: 'sm',
    buttonText: intl.string(t.SEARCH_FILTERS_MODAL_FILTER_TOO_LONG_ALERT_CONFIRM_TEXT),
  })),

  commandFailed: defineAlert(({ onRetry }: { onRetry: () => void }) => ({
    title: intl.string(t.APP_LAUNCHER_UNKNOWN_COMMAND_ERROR_MODAL_TITLE),
    subtitle: intl.string(t.APP_LAUNCHER_UNKNOWN_COMMAND_ERROR_MODAL_BODY),
    size: 'sm',
    buttonText: intl.string(t.RETRY),
    onConfirm: onRetry,
  })),

  scheduledMessageLimit: defineLimit({
    title: t.SCHEDULED_MESSAGES_TOO_MANY_TITLE,
    body: t.SCHEDULED_MESSAGES_TOO_MANY_BODY,
    manage: t.SCHEDULED_MESSAGES_MANAGE,
  }),

  reminderLimit: defineLimit({ ...FOR_LATER, body: t.FOR_LATER_TOO_MANY_REMINDERS_BODY }),

  bookmarkLimit: defineLimit({ ...FOR_LATER, body: t.FOR_LATER_TOO_MANY_BODY }),

  notSpam,
};
