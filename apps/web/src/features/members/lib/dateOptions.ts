import { DAY, HOUR, type MemberDateOption, type MemberDateRange } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { formatDate, toMoment } from 'discord-mana';

interface DateChoice {
  option: MemberDateOption;
  label: PlainMessage;

  /** Gets since when it has to have happened. */
  getStart?: () => number;
}

const ago = (time: number) => () => Date.now() - time;

export const DATE_CHOICES: DateChoice[] = [
  { option: 'all', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_ALL },
  { option: 'hour', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_1_HOUR, getStart: ago(HOUR) },
  { option: 'day', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_24_HOURS, getStart: ago(DAY) },
  { option: 'week', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_7_DAYS, getStart: ago(7 * DAY) },
  { option: 'twoWeeks', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_2_WEEKS, getStart: ago(14 * DAY) },
  { option: 'fourWeeks', label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_4_WEEKS, getStart: ago(28 * DAY) },
  {
    option: 'threeMonths',
    label: t.MEMBER_SAFETY_DATE_OPTION_LABEL_3_MONTHS,
    getStart: () => toMoment(new Date()).subtract(3, 'months').valueOf(),
  },
];

/** Like "Jan 1st, 2027". */
export const formatDay = (time: number | null) => (time === null ? null : formatDate(new Date(time), 'MMM Do, YYYY'));

export const formatRange = ({ option, after, before }: MemberDateRange) => {
  if (option !== 'custom' || (after === null && before === null)) {
    return null;
  }

  if (after !== null && before !== null) {
    return `${formatDay(after)} - ${formatDay(before)}`;
  }

  return after !== null
    ? intl.formatToPlainString(t.MEMBER_SAFETY_DATE_OPTION_AFTER_ONLY, { date: formatDay(after)! })
    : intl.formatToPlainString(t.MEMBER_SAFETY_DATE_OPTION_BEFORE_ONLY, { date: formatDay(before)! });
};
