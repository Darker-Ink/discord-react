import { APIError, ErrorCode, getErrorMessage, MaxCount, type MessageReference } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { showInboxTip } from '@/shared/lib/inboxTip';
import { createReminder } from './actions';
import { sendModals } from './sendModals';

/** Says how it went by itself, so the modal doesn't have to wait. */
export const addReminder = async (message: MessageReference, dueAt: Date, onManage?: () => void) => {
  try {
    await createReminder(message, dueAt);

    showInboxTip({ text: intl.string(t.MESSAGE_REMINDERS_CREATE_SUCCESS), icon: 'clock' });
  } catch (error) {
    if (error instanceof APIError && error.code === ErrorCode.TooManySavedMessages) {
      await sendModals.reminderLimit.open({ max: MaxCount.Reminders, onManage });
    } else {
      showToast({ text: getErrorMessage(error) || intl.string(t.ERROR_GENERIC_TITLE), variant: 'critical' });
    }
  }
};
