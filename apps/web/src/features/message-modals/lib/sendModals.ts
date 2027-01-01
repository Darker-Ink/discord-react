import { confirmations } from '@discord-react/settings';
import { defineAlert, defineConfirm, defineModal, type ModalOpener } from '@/features/modals';

interface MessageTooLongProps {
  maxLength: number;

  /** Sends the text as message.txt. */
  onUploadAsFile: () => void;
}

interface LimitProps {
  max: number;

  /** Opens the inbox on the right tab. */
  onManage?: () => void;
}

const defineLimit = (describe: (max: number) => string) =>
  defineConfirm(({ max, onManage }: LimitProps) => ({
    title: 'Oops! Limit reached.',
    subtitle: describe(max),
    size: 'sm',
    confirmText: 'Manage Messages',
    cancelText: 'Okay',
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
    title: 'Your message is too long...',
    subtitle: `You’ve hit the ${maxLength.toLocaleString()} character count limit.`,
    confirmText: 'Upload as File',
    variant: 'primary',
    onConfirm: onUploadAsFile,
  })),

  sendingTooFast: defineAlert(() => ({
    title: 'WOAH THERE. WAY TOO SPICY',
    subtitle: "You're sending messages too quickly!",
    size: 'sm',
    buttonText: 'Enter the chill zone',
  })),

  searchTooLong: defineAlert(() => ({
    title: 'Unable to add filter',
    subtitle: 'You have reached the maximum length for a search query.',
    size: 'sm',
    buttonText: 'Back to editing',
  })),

  commandFailed: defineAlert(({ onRetry }: { onRetry: () => void }) => ({
    title: 'Something went wrong...',
    subtitle: 'We were unable to run the command. Please try again later.',
    size: 'sm',
    buttonText: 'Retry',
    onConfirm: onRetry,
  })),

  scheduledMessageLimit: defineLimit((max) => {
    return `You've reached the limit of ${max} scheduled messages. Cancel one to schedule another.`;
  }),

  reminderLimit: defineLimit((max) => {
    return `You've reached the limit for reminders (${max} total). To add more, please delete a few reminders.`;
  }),

  bookmarkLimit: defineLimit((max) => {
    return `You've reached the limit for bookmarks (${max} total). To add more, please delete a few messages.`;
  }),

  notSpam,
};
