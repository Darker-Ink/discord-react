import { ErrorCode, MaxCount, APIError, type MessageReference } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { createReminder } from './actions';
import { sendModals } from './sendModals';

/** Says how it went by itself, so the modal doesn't have to wait. */
export const addReminder = async (message: MessageReference, dueAt: Date, onManage?: () => void) => {
  try {
    await createReminder(message, dueAt);

    showToast({ text: intl.string(t.MESSAGE_REMINDERS_CREATE_SUCCESS), variant: 'success' });
  } catch (error) {
    if (error instanceof APIError && error.code === ErrorCode.TooManySavedMessages) {
      await sendModals.reminderLimit.open({ max: MaxCount.Reminders, onManage });
    } else {
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  }
};
