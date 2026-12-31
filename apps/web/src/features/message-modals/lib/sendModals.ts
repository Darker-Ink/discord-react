import { defineAlert, defineConfirm } from '@/features/modals';

interface MessageTooLongProps {
  maxLength: number;

  /** Sends the text as message.txt. */
  onUploadAsFile: () => void;
}

interface LimitProps {
  max: number;

  /** Opens the inbox on the right tab. */
  onManage: () => void;
}

const defineLimit = (describe: (max: number) => string) =>
  defineConfirm(({ max, onManage }: LimitProps) => ({
    title: 'Oops! Limit reached.',
    subtitle: describe(max),
    confirmText: 'Manage Messages',
    cancelText: 'Okay',
    variant: 'primary',
    onConfirm: onManage,
  }));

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
    buttonText: 'Enter the chill zone',
  })),

  commandFailed: defineConfirm(({ onRetry }: { onRetry: () => unknown }) => ({
    title: 'Something went wrong...',
    subtitle: 'We were unable to run the command. Please try again later.',
    confirmText: 'Retry',
    variant: 'primary',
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

  notSpam: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: "Confirm this isn't spam",
    subtitle: "Are you sure this message isn't spam?",
    confirmText: 'Confirm',
    variant: 'primary',
    setting: 'markAsNotSpam',
    onConfirm,
  })),
};
