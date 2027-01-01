import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channel-settings' };

export default defineMessages({
  AUTO_ARCHIVE_DURATION_1_HOUR: '1 Hour',
  AUTO_ARCHIVE_DURATION_1_WEEK: '1 Week',
  AUTO_ARCHIVE_DURATION_24_HOURS: '24 Hours',
  AUTO_ARCHIVE_DURATION_3_DAYS: '3 Days',
  CHANNEL_CONTENT_VISIBILITY: 'Content Visibility',
  CHANNEL_CONTENT_VISIBILITY_DEFAULT: 'Default',
  CHANNEL_CONTENT_VISIBILITY_DEFAULT_DESCRIPTION: 'Channel content is always visible.',
  CHANNEL_LINKED_LOBBY_CHANNEL_CONTENT_VISIBILITY_DISABLED_REASON: 'Linked channels must be always visible.',
  CHANNEL_SETTINGS: 'Channel Settings',
  CHANNEL_TOPIC_EMPTY: 'Let everyone know how to use this channel!',
  FORM_HELP_AUTO_ARCHIVE_DURATION:
    'Threads will not show in the channel list after being inactive for the specified duration.',
  FORM_HELP_AUTO_ARCHIVE_DURATION_FORUM_POST:
    'Posts will not show in the channel list after being inactive for the specified duration.',
  FORM_HELP_BITRATE:
    'ALL THE BITS! Going above {bitrate, number} kbps may adversely affect people on poor connections.',
  FORM_HELP_DEFAULT_AUTO_ARCHIVE_DURATION:
    'New threads will not show in the channel list after being inactive for the specified duration.',
  FORM_HELP_DEFAULT_AUTO_ARCHIVE_DURATION_FORUM_POST:
    'New posts will not show in the channel list after being inactive for the specified duration.',
  FORM_HELP_FORUM_TAGS: 'Help people organize their posts into subcategories by creating a tag.',
  FORM_HELP_NSFW:
    'Users will need to confirm they are of over the legal age to view in the content in this channel.\nAge-restricted channels are exempt from the explicit content filter.',
  FORM_HELP_REGION_OVERRIDE:
    'Anyone in this channel will attempt to connect to the region you set, regardless of where they live. Regions affect voice and video quality. Leave it on Automatic and Discord will figure out what works best.',
  FORM_HELP_SLOWMODE:
    'Members will be restricted to sending one message and creating one thread per this interval, unless they have the Bypass Slowmode permission.',
  FORM_HELP_SLOWMODE_FORUM:
    'Members will be restricted to creating one post per this interval, unless they have the Bypass Slowmode permission.',
  FORM_HELP_SLOWMODE_THREAD:
    'Members will be restricted to sending one message per this interval, unless they have the Bypass Slowmode permission.',
  FORM_HELP_THREAD_INVITABLE:
    'When disabled, only moderators and the thread creator can add new members to this thread.',
  FORM_HELP_USER_LIMIT:
    'Limits the number of users that can connect to this voice channel. Users with the **Move Members** permission\nignore this limit and can move other users into the channel.',
  FORM_HELP_USER_LIMIT_STAGE:
    'Limits the number of users that can connect to this Stage channel. Users with the **Move Members** permission\nignore this limit and can move other users into the channel.',
  FORM_HELP_VIDEO_QUALITY_MODE:
    'Sets camera video quality for all channel participants. Choose **Auto** for optimal performance.',
  FORM_LABEL_BITRATE: 'Bitrate',
  FORM_LABEL_CHANNEL_GUIDELINES: 'Post Guidelines',
  FORM_LABEL_NSFW_CHANNEL: 'Age-Restricted Channel',
  FORM_LABEL_OFF: 'Off',
  FORM_LABEL_REGION_OVERRIDE: 'Region Override',
  FORM_LABEL_SLOWMODE: 'Slowmode',
  FORM_LABEL_SLOWMODE_SEARCH_PLACEHOLDER: 'Select a default or enter a custom duration!',
  FORM_LABEL_USER_LIMIT: 'User Limit',
  FORM_LABEL_VIDEO_QUALITY: 'Video Quality',
  FORM_THREAD_AUTO_ARCHIVE_SECTION_LABEL: 'Hide After Inactivity',
  FORUM_CHANNEL_SETTINGS_DEFAULT_LAYOUT: 'Default Layout',
  FORUM_CHANNEL_SETTINGS_DEFAULT_LAYOUT_DESCRIPTION:
    'Set the default layout view to a media-focused gallery or a text-focused list. Members will still be able to toggle between these options.',
  FORUM_CHANNEL_SETTINGS_GRID_VIEW: 'Gallery View',
  FORUM_CHANNEL_SETTINGS_LIST_VIEW: 'List View',
  FORUM_DEFAULT_REACTION: 'Default Reaction',
  FORUM_DEFAULT_REACTION_DESCRIPTION:
    'Pick a default emoji that your members will use to react to a post from this channel.',
  FORUM_DEFAULT_SORT_ORDER: 'Sort Order',
  FORUM_DEFAULT_SORT_ORDER_DESCRIPTION:
    'Set the default sort order for new posts. Members will still be able to toggle between these options.',
  FORUM_DEFAULT_TAG_MATCH_DESCRIPTION:
    'Set the default tag matching behaviour. Members will still be able to toggle between these options.',
  FORUM_POST_TITLE: 'Post Title',
  FORUM_REQUIRE_TAG_NOTE: 'Require people to select tags when posting',
  FORUM_SETTING_SLOW_MODE_MESSAGES: 'Messages',
  FORUM_SETTING_SLOW_MODE_MESSAGE_TEXT:
    'Members will be limited to one message per this interval for any new posts, unless they have the Bypass Slowmode permission.',
  FORUM_SETTING_SLOW_MODE_POSTS: 'Posts',
  FORUM_SORT_ACTIVITY: 'Recent Activity',
  FORUM_SORT_CREATION: 'Creation Time',
  FORUM_TAG_EDIT_LABEL: '{name}, edit tag',
  MARKDOWN_BOLD: 'Bold',
  MARKDOWN_INLINE_CODE: 'Code',
  MARKDOWN_ITALIC: 'Italic',
  MARKDOWN_STRIKETHROUGH: 'Strikethrough',
  MARKDOWN_UNDERLINE: 'Underline',
  MEDIA_CHANNEL_HIDE_MEDIA_DOWNLOAD_OPTIONS_TOGGLE_DESCRIPTION:
    'Allows members to save, copy, and share media attachments uploaded to this channel. However, files that cannot be embedded can still be downloaded.',
  MEDIA_CHANNEL_HIDE_MEDIA_DOWNLOAD_OPTIONS_TOGGLE_LABEL: 'Show Option to Save and Copy Embedded Media',
  NO_USER_LIMIT: 'No Limit',
  NUM_USERS: '{num, plural, one {# user} other {# users}}',
  QUOTE: 'Quote',
  SPOILER_CHANNEL: 'Spoiler Channel',
  SPOILER_CHANNEL_DESCRIPTION:
    'Mark this channel as containing spoilers, so that plot twists, heavy topics, or other sensitive discussions are hidden until users choose to view.',
});
