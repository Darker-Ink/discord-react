import { APIError, type MessageReference } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { createReminder } from './actions';
import { sendModals } from './sendModals';

const MAX_REMINDERS = 50;

const TOO_MANY_SAVED_MESSAGES = 30074;

/** Says how it went by itself, so the modal doesn't have to wait. */
export const addReminder = async (message: MessageReference, dueAt: Date, onManage?: () => void) => {
  try {
    await createReminder(message, dueAt);

    showToast({ text: intl.string(t.MESSAGE_REMINDERS_CREATE_SUCCESS), variant: 'success' });
  } catch (error) {
    if (error instanceof APIError && error.code === TOO_MANY_SAVED_MESSAGES) {
      await sendModals.reminderLimit.open({ max: MAX_REMINDERS, onManage });
    } else {
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  }
};
