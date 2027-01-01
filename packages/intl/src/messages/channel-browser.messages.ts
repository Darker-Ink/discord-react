import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channel-browser' };

export default defineMessages({
  ACTIVE_FORUM_POST_COUNT: '{count, plural, one {# Active Post} other {# Active Posts}}',
  CHANNEL_BROWSER_ACTIVE_TEXT: 'Active {timeAgo}',
  CHANNEL_BROWSER_DISABLED_BY_CATEGORY: 'You must unfollow this category to add or remove specific channels.',
  CHANNEL_BROWSER_SEARCH_PLACEHOLDER: 'Search Channels',
  CHANNEL_BROWSER_SELECT_ALL: 'Follow Category',
  CHANNEL_BROWSER_VIEW: 'View',
  CUSTOMIZE_COMMUNITY_ADD_CHANNELS:
    'You received {count, plural, =1 {the $[{channel1}](itemHook) channel.} =2 {the $[{channel1}](itemHook) and $[{channel2}](itemHook) channels.} other {$[{channel1}](itemHook), $[{channel2}](itemHook), and {extraCount, plural, one {# other channel} other {# other channels}}.}}',
  CUSTOMIZE_COMMUNITY_ADD_CHANNELS_AND_ROLES:
    'You received {channelCount, plural, =1 {the $[{channel1}](itemHook) channel} =2 {the $[{channel1}](itemHook) and $[{channel2}](itemHook) channels} other {$[{channel1}](itemHook), $[{channel2}](itemHook), and {extraChannelCount, plural, one {# other channel} other {# other channels}}}}, and {roleCount, plural, =1 {the $[{role1}](itemHook) role.} =2 {the $[{role1}](itemHook) and $[{role2}](itemHook) roles.} other {$[{role1}](itemHook), $[{role2}](itemHook), and {extraRoleCount, plural, one {# other role} other {# other roles}}.}}',
  CUSTOMIZE_COMMUNITY_ADD_ROLES:
    'You received {count, plural, =1 {the $[{role1}](itemHook) role.} =2 {the $[{role1}](itemHook) and $[{role2}](itemHook) roles.} other {$[{role1}](itemHook), $[{role2}](itemHook), and {extraCount, plural, one {# other role} other {# other roles}}.}}',
  CUSTOMIZE_COMMUNITY_EMPTY_DESCRIPTION: 'You can add and remove channels from [Browse Channels]({onBrowseChannels}).',
  CUSTOMIZE_COMMUNITY_EMPTY_HEADER: 'There are no customization options yet.',
  CUSTOMIZE_COMMUNITY_PROFILE: 'My Profile',
  CUSTOMIZE_COMMUNITY_PROFILE_DESCRIPTION: "This is how you'll look to others!",
  ONBOARDING_CHOOSE_ALL_OPTIONS: 'Choose all that apply.',
  ONBOARDING_PROMPT_ANSWERS_NEW: '{count, plural, one {New Option} other {New Options}}',
  ONBOARDING_PROMPT_MEMBER_DESCRIPTION: 'Answer questions to get access to more channels and roles.',
  ONBOARDING_PROMPT_QUESTIONS_HEADER: '{count, plural, one {Customization Question} other {Customization Questions}}',
  OPT_IN_GUILD_NOTICE_CTA: 'Customize',
});
