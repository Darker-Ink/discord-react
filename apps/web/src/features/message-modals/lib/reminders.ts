import { APIError, ErrorCode, getErrorMessage, InboxTab, MaxCount, type MessageReference } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { openInbox } from '@/shared/lib/inbox';
import { showInboxTip, type InboxTip } from '@/shared/lib/inboxTip';
import { sendModals } from './sendModals';

const showError = (error: unknown) => {
  showToast({ text: getErrorMessage(error) || intl.string(t.ERROR_GENERIC_TITLE), variant: 'critical' });
};

const explain = async (error: unknown, isReminder: boolean) => {
  if (!(error instanceof APIError && error.code === ErrorCode.TooManySavedMessages)) {
    showError(error);

    return;
  }

  await (isReminder
    ? sendModals.reminderLimit.open({ max: MaxCount.Reminders, onManage: () => openInbox(InboxTab.REMINDERS) })
    : sendModals.bookmarkLimit.open({ max: MaxCount.Bookmarks, onManage: () => openInbox(InboxTab.BOOKMARKS) }));
};

/** Says how it went by itself, so the modal doesn't have to wait. It's `isQuiet` where the user sees the reminder. */
export const addReminder = async (message: MessageReference, dueAt: Date, { isQuiet = false } = {}) => {
  try {
    await client.inbox.save(message, { dueAt, source: isQuiet ? 'for_later_list' : 'context_menu' });

    if (!isQuiet) {
      showInboxTip({ text: intl.string(t.MESSAGE_REMINDERS_CREATE_SUCCESS), icon: 'clock' });
    }
  } catch (error) {
    await explain(error, true);
  }
};

export const addBookmark = async (
  message: MessageReference,
  source: 'context_menu' | 'message_toolbar' = 'context_menu',
) => {
  try {
    await client.inbox.save(message, { source });
    showInboxTip({ text: intl.string(t.MESSAGE_BOOKMARKS_CREATE_SUCCESS_LONG), icon: 'bookmark' });
  } catch (error) {
    await explain(error, false);
  }
};

const removeSaved = async (message: MessageReference, tip: InboxTip) => {
  try {
    await client.inbox.unsave(message);
    showInboxTip(tip);
  } catch (error) {
    showError(error);
  }
};

export const removeBookmark = (message: MessageReference) => {
  return removeSaved(message, { text: intl.string(t.MESSAGE_BOOKMARKS_DELETE_SUCCESS), icon: 'bookmark' });
};

export const removeReminder = (message: MessageReference) => {
  return removeSaved(message, { text: intl.string(t.MESSAGE_REMINDERS_DELETE_SUCCESS), icon: 'clock' });
};
