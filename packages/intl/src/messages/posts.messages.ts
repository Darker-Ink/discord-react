import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './posts' };

export default defineMessages({
  EXPLICIT_CONTENT_ALT: 'Content Warning: This may contain sensitive content',
  FORM_POST_CREATED_AGO_TIMESTAMP_DAYS: 'Posted {count}d ago',
  FORM_POST_CREATED_AGO_TIMESTAMP_HOURS: 'Posted {count}h ago',
  FORM_POST_CREATED_AGO_TIMESTAMP_MINUTES: 'Posted {count}m ago',
  FORUM_FOLLOWING_POST: 'Following',
  FORUM_FOLLOW_TOOLTIP: 'Add this post to your channel list and receive notifications about it.',
  FORUM_PIN_CONFIRM_BODY:
    'There’s a post that’s pinned already. Pinning this post will remove the existing pinned post.',
  FORUM_PIN_CONFIRM_TITLE: 'Pin this post?',
  FORUM_POST_ARIA_LABEL: 'Post {title}, {count, plural, one {# message} other {# messages}}',
  FORUM_POST_AUTHOR_A11Y_LABEL: '{name}, post author',
  FORUM_POST_BLOCKED_FIRST_MESSAGE: 'Post contains a blocked message',
  FORUM_POST_CREATED_AT_TOOLTIP: 'Posted {timestamp}',
  FORUM_POST_HEADER_NOTICE_ACTIVE_LOCKED: 'This post has been locked. Only moderators can send messages.',
  FORUM_POST_HEADER_NOTICE_LOCKED: 'This post has been closed and locked. Only moderators can reopen it.',
  FORUM_POST_IGNORED_FIRST_MESSAGE: 'Post contains an ignored message',
  FORUM_POST_MESSAGE_COUNT_SHORT: '{count} New',
  FORUM_POST_TEXTAREA_PLACEHOLDER: 'Send a message in {channel}',
  FORUM_REACT_TO_POST: 'React to Post',
  FORUM_START_THE_CONVERSATION_DESCRIPTION: 'Be the first to share what you think!',
  FORUM_START_THE_CONVERSATION_HEADER: 'Start the conversation!',
  FORUM_TAGS: 'Tags',
  FORUM_TAG_A11Y_FILTER_BY_TAG: 'Filter by tag, {tagName}',
  FORUM_TAG_POST_EDIT: 'Edit Tags',
  JUMP_TO_TOP: 'Jump To Top',
  OPEN_IN_SPLIT_VIEW: 'Open in Split View',
  PINNED_POST: 'Pinned',
  PIN_POST: 'Pin Post',
  SPOILER_HIDDEN_A11Y_LABEL: 'spoiler, hidden',
  UNPIN_POST: 'Unpin Post',
});
