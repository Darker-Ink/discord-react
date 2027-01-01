import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './posts' };

export default defineMessages({
  FORM_POST_CREATED_AGO_TIMESTAMP_DAYS: 'Posted {count}d ago',
  FORM_POST_CREATED_AGO_TIMESTAMP_HOURS: 'Posted {count}h ago',
  FORM_POST_CREATED_AGO_TIMESTAMP_MINUTES: 'Posted {count}m ago',
  FORUM_POST_ARIA_LABEL: 'Post {title}, {count, plural, one {# message} other {# messages}}',
  FORUM_POST_AUTHOR_A11Y_LABEL: '{name}, post author',
  FORUM_POST_BLOCKED_FIRST_MESSAGE: 'Post contains a blocked message',
  FORUM_POST_CREATED_AT_TOOLTIP: 'Posted {timestamp}',
  FORUM_POST_IGNORED_FIRST_MESSAGE: 'Post contains an ignored message',
  FORUM_POST_MESSAGE_COUNT_SHORT: '{count} New',
  FORUM_TAGS: 'Tags',
  FORUM_TAG_A11Y_FILTER_BY_TAG: 'Filter by tag, {tagName}',
  PINNED_POST: 'Pinned',
  SPOILER_HIDDEN_A11Y_LABEL: 'spoiler, hidden',
});
