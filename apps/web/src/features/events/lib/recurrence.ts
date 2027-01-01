import { getWeekOfMonth, getRepeat, type RecurrenceRule, type Repeat } from '@discord-react/core';
import { formatMonthDay, formatWeekday } from './dates';

const NTH = ['first', 'second', 'third', 'fourth', 'fifth'];

/** What to pick from for an event that starts at this time. */
export const getRepeatOptions = (start: Date, current: Repeat) => {
  const weekday = formatWeekday(start);
  const isWeekend = [0, 6].includes(start.getDay());

  const options: [Repeat, string][] = [
    ['none', 'Does not repeat'],
    ['weekly', `Weekly on ${weekday}`],
    ['biweekly', `Every other ${weekday}`],
    ['monthly', `Monthly on the ${NTH[getWeekOfMonth(start.getDate()) - 1]} ${weekday}`],
    ['yearly', `Annually on ${formatMonthDay(start)}`],
    ['daily', 'Every day'],
  ];

  if (!isWeekend) {
    options.push(['weekdays', 'Every weekday (Monday to Friday)']);
  }

  // Only Discord's staff can pick this one, but it has to show for events that have it.
  if (current === 'weekends') {
    options.push(['weekends', 'Every weekend (Saturday and Sunday)']);
  }

  return options.map(([value, label]) => ({ id: value, value, label }));
};

export const describeRepeat = (rule: RecurrenceRule, start: Date) => {
  const weekday = formatWeekday(start);

  switch (getRepeat(rule, start)) {
    case 'none':
      return null;

    case 'daily':
      return 'Repeats every day';

    case 'weekdays':
      return 'Repeats every weekday (Monday to Friday)';

    case 'weekends':
      return 'Repeats every weekend (Saturday and Sunday)';

    case 'weekly':
      return `Repeats every ${weekday}`;

    case 'biweekly':
      return `Repeats every other ${weekday}`;

    case 'monthly':
      return `Repeats monthly on the ${NTH[getWeekOfMonth(start.getDate()) - 1]} ${weekday}`;

    case 'yearly':
      return `Repeats every ${formatMonthDay(start)}`;
  }
};
