import { intl, t } from '@discord/i18n';
import { formatDate, type ForumPostI18n } from 'discord-mana';
import { formatCappedCount } from '@/features/language/lib/formatCappedCount';

export const createForumPostText = (): ForumPostI18n => ({
  POST_LABEL: (title, messageCount) =>
    formatCappedCount(messageCount, (count) => intl.formatToPlainString(t.FORUM_POST_ARIA_LABEL, { title, count })),

  ORIGINAL_MESSAGE_DELETED: intl.string(t.REPLY_QUOTE_MESSAGE_DELETED),
  BLOCKED_MESSAGE: intl.string(t.FORUM_POST_BLOCKED_FIRST_MESSAGE),
  IGNORED_MESSAGE: intl.string(t.FORUM_POST_IGNORED_FIRST_MESSAGE),
  NEW_MESSAGE_COUNT: (count) => intl.formatToPlainString(t.FORUM_POST_MESSAGE_COUNT_SHORT, { count }),
  PINNED: intl.string(t.PINNED_POST),
  TAGS: intl.string(t.FORUM_TAGS),
  FILTER_BY_TAG: (tagName) => intl.formatToPlainString(t.FORUM_TAG_A11Y_FILTER_BY_TAG, { tagName }),
  POST_AUTHOR: (name) => intl.formatToPlainString(t.FORUM_POST_AUTHOR_A11Y_LABEL, { name }),
  OBSCURED_CONTENT: intl.string(t.OBSCURED_CONTENT),
  SPOILER_HIDDEN: intl.string(t.SPOILER_HIDDEN_A11Y_LABEL),
  SENSITIVE_HIDDEN: intl.string(t.EXPLICIT_CONTENT_ALT),
  VIDEO: intl.string(t.VIDEO),

  TIME_AGO_MINUTES: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_MINUTES, { count }),
  TIME_AGO_HOURS: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_HOURS, { count }),
  TIME_AGO_DAYS: (count) => intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_DAYS, { count }),
  TIME_AGO_MONTHS: intl.string(t.THREAD_BROWSER_TIMESTAMP_MORE_THAN_MONTH),
  POSTED_AT: (timestamp) => intl.formatToPlainString(t.FORUM_POST_CREATED_AT_TOOLTIP, { timestamp }),
  POSTED_MINUTES_AGO: (count) => intl.formatToPlainString(t.FORM_POST_CREATED_AGO_TIMESTAMP_MINUTES, { count }),
  POSTED_HOURS_AGO: (count) => intl.formatToPlainString(t.FORM_POST_CREATED_AGO_TIMESTAMP_HOURS, { count }),
  POSTED_DAYS_AGO: (count) => intl.formatToPlainString(t.FORM_POST_CREATED_AGO_TIMESTAMP_DAYS, { count }),
  DATE: (date) => intl.data.formatDate(date, { format: 'long' }),
  DATE_TIME: (date) => formatDate(date, 'LLLL'),
});
