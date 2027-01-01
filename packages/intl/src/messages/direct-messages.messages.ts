import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './direct-messages' };

export default defineMessages({
  CHANNEL_BLOCKED_A11Y_LABEL: 'Account is blocked',
  CHANNEL_IGNORED_A11Y_LABEL: 'Account is ignored',
  CHANNEL_MUTED_A11Y_HINT: 'Muted',
  CLEAN_UP_INACTIVE_GDMS_MORE_TOOLTIP: 'More',
  DIRECT_MESSAGE_A11Y_LABEL: '{channelName} (direct message)',
  DIRECT_MESSAGE_A11Y_LABEL_WITH_UNREADS: 'unread, {channelName} (direct message)',
  DM_SEARCH_PLACEHOLDER_OVERFLOW_TOOLTIP: '$[Find or start a conversation](tooltipHook)',
  GROUP_MESSAGE_A11Y_LABEL: '{channelName} (group message)',
  GROUP_MESSAGE_A11Y_LABEL_WITH_UNREADS: 'unread, {channelName} (group message)',
  MEMBERS_HEADER: '{members, plural, =0 {No Members} one {# Member} other {# Members}}',
  PRIVATE_CHANNELS_A11Y_LABEL: 'Private channels',
  SYSTEM_DM_ACTIVITY_TEXT: 'Official Discord Message',
});
