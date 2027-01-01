import { HOUR, MINUTE, type MessageReference } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { addReminder } from './reminders';
import { scheduleModals } from './scheduleModals';

const MORNING = 9;
const MONDAY = 1;

/** At nine, `days` from now. */
const getMorning = (days: number) => {
  const date = new Date();

  date.setDate(date.getDate() + days);
  date.setHours(MORNING, 0, 0, 0);

  return date;
};

const isMorningOver = () => new Date().getHours() >= MORNING;

const getNextMonday = () => {
  const today = new Date().getDay();
  const isToday = today === MONDAY && !isMorningOver();

  return getMorning(isToday ? 0 : (MONDAY - today + 7) % 7 || 7);
};

const getOptions = () => [
  { label: t.MESSAGE_REMINDERS_IN_THIRTY_MIN, dueAt: new Date(Date.now() + 30 * MINUTE) },
  { label: t.MESSAGE_REMINDERS_IN_ONE_HOUR, dueAt: new Date(Date.now() + HOUR) },
  { label: t.MESSAGE_REMINDERS_IN_FOUR_HOURS, dueAt: new Date(Date.now() + 4 * HOUR) },
  isMorningOver()
    ? { label: t.MESSAGE_REMINDERS_TOMORROW_MORNING, dueAt: getMorning(1) }
    : { label: t.MESSAGE_REMINDERS_THIS_MORNING, dueAt: getMorning(0) },
  { label: t.MESSAGE_REMINDERS_NEXT_WEEK, dueAt: getNextMonday() },
];

/** When to be reminded of a message. Menus read their children, so this can't be a component. */
export const renderReminderItems = (message: MessageReference, { isQuiet = false } = {}) => [
  ...getOptions().map(({ label, dueAt }) => (
    <MenuItem
      key={intl.string(label)}
      id={`create-reminder-${intl.string(label)}`}
      label={intl.string(label)}
      action={() => void addReminder(message, dueAt, { isQuiet })}
    />
  )),

  <MenuItem
    key="custom"
    id="create-reminder-custom"
    label={intl.string(t.MESSAGE_REMINDERS_CUSTOM_DUE)}
    action={() => void scheduleModals.customReminder.open({ message, isQuiet })}
  />,
];
