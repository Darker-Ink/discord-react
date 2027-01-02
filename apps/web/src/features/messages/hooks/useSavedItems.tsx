import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BookmarkIcon, BookmarkOutlineIcon, CheckmarkSmallIcon, formatSpan, MenuGroup, MenuItem } from 'discord-mana';
import { addBookmark, removeBookmark, removeReminder, renderReminderItems } from '@/features/message-modals';
import { useSavedState } from '@/features/messages/hooks/useSavedState';
import { useCurrentMinute } from '@/shared/hooks/useCurrentMinute';

const formatDue = (dueAt: number, now: number) => {
  const duration = formatSpan(dueAt - now);

  return intl.formatToPlainString(
    now > dueAt ? t.MESSAGE_REMINDERS_REMINDER_OVERDUE : t.MESSAGE_REMINDERS_REMINDER_DUE_IN,
    { duration },
  );
};

/** To bookmark a message or to be reminded of it. Menus read their children, so this can't be a component. */
export const useSavedItems = (message: Message, canSave: boolean) => {
  const { isBookmark, dueAt } = useSavedState(message);
  const now = useCurrentMinute();
  const isReminder = dueAt !== null;

  if (!canSave && !isBookmark && !isReminder) {
    return null;
  }

  const BookmarkItemIcon = isBookmark ? BookmarkIcon : BookmarkOutlineIcon;
  const times = renderReminderItems(message);

  return (
    <>
      {!isReminder && (
        <MenuItem
          id="bookmark"
          label={intl.string(isBookmark ? t.FOR_LATER_REMOVE : t.FOR_LATER_SAVE)}
          icon={BookmarkItemIcon}
          action={() => void (isBookmark ? removeBookmark(message) : addBookmark(message))}
        />
      )}

      <MenuItem id="reminder" label={intl.string(isReminder ? t.MESSAGE_REMINDERS_EDIT : t.MESSAGE_REMINDERS_CREATE)}>
        {isReminder ? (
          <>
            <MenuGroup label={formatDue(dueAt, now)}>
              <MenuItem
                id="mark-complete"
                label={intl.string(t.MESSAGE_REMINDERS_MARK_COMPLETE)}
                icon={CheckmarkSmallIcon}
                action={() => void removeReminder(message)}
              />
            </MenuGroup>

            <MenuGroup label={intl.string(t.MESSAGE_REMINDERS_EDIT)}>{times}</MenuGroup>
          </>
        ) : (
          <MenuGroup label={intl.string(t.MESSAGE_REMINDERS_REMIND_ME)}>{times}</MenuGroup>
        )}
      </MenuItem>
    </>
  );
};
