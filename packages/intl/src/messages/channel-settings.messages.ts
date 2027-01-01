import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channel-settings' };

export default defineMessages({
  AUTO_ARCHIVE_DURATION_1_HOUR: '1 Hour',
  AUTO_ARCHIVE_DURATION_1_WEEK: '1 Week',
  AUTO_ARCHIVE_DURATION_24_HOURS: '24 Hours',
  AUTO_ARCHIVE_DURATION_3_DAYS: '3 Days',
  CANNOT_PRIVATIZE_CHANNEL: 'Cannot Make Channel Private',
  CATEGORY_PERMISSIONS_SUBTITLE: 'Use permissions to customize who can do what in this category.',
  CATEGORY_SETTINGS: 'Category Settings',
  CHANNEL_CONTENT_VISIBILITY: 'Content Visibility',
  CHANNEL_CONTENT_VISIBILITY_DEFAULT: 'Default',
  CHANNEL_CONTENT_VISIBILITY_DEFAULT_DESCRIPTION: 'Channel content is always visible.',
  CHANNEL_LINKED_LOBBY_CHANNEL_CONTENT_VISIBILITY_DISABLED_REASON: 'Linked channels must be always visible.',
  CHANNEL_LOCKED_TO_CATEGORY: 'Permissions synced with category: **{categoryName}**',
  CHANNEL_PERMISSIONS: 'Channel Permissions',
  CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP: 'Remove access to channel.',
  CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_ADMINISTRATOR: 'Cannot be removed due to Administrator access.',
  CHANNEL_PERMISSIONS_ADD_MEMBERS_TOOLTIP_OWNER: 'Server owner cannot be removed.',
  CHANNEL_PERMISSIONS_ADVANCED_PERMISSIONS: 'Advanced permissions',
  CHANNEL_PERMISSIONS_CANNOT_REMOVE_MODERATOR: 'Cannot remove permissions',
  CHANNEL_PERMISSIONS_EVERYONE_CAN_NOT_VIEW_WARNING:
    'Heads up, @everyone does not have permission to view or connect to channels in this server. All channels will be default hidden to members. Use the Advanced View to give specific roles or members access to this channel.',
  CHANNEL_PERMISSIONS_EVERYONE_IS_ADMIN_WARNING:
    'All members can view this channel because @everyone has Administrator permissions. You can change this in Roles via Server Settings.',
  CHANNEL_PERMISSIONS_MEMBER_ACTIONS_MENU_LABEL: 'Channel Permissions Member Actions',
  CHANNEL_PERMISSIONS_MODERATOR_LABEL: 'Who is a Stage moderator for this channel?',
  CHANNEL_PERMISSIONS_MODERATOR_TITLE: 'Stage Moderators',
  CHANNEL_PERMISSIONS_NOT_MODERATOR: 'You are not a Stage moderator.',
  CHANNEL_PERMISSIONS_NO_ROLES: 'No Roles',
  CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION:
    'By making a channel private, only select members and roles will be able to view this channel.',
  CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION_VOICE:
    'By making a channel private, only select members and roles will have access to view or connect to this channel.',
  CHANNEL_PERMISSIONS_REMOVE_MODERATOR: 'Remove Stage moderator from channel.',
  CHANNEL_PERMISSIONS_ROLE_ACTIONS_MENU_LABEL: 'Channel Permissions Role Actions',
  CHANNEL_PERMISSIONS_SUBTITLE: 'Use permissions to customize who can do what in this channel.',
  CHANNEL_SETTINGS: 'Channel Settings',
  CHANNEL_TOPIC_EMPTY: 'Let everyone know how to use this channel!',
  DESIGNATE_OTHER_CHANNEL_ONBOARDING_PRIVATE:
    'You must designate a replacement Default Channel in [Server Settings > Community > Onboarding](onClick) before this channel can be made private.',
  DESKTOP_ADD_COLON: 'Add:',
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
  FORM_LABEL_CATEGORY_PERMISSIONS: 'Who can access this category?',
  FORM_LABEL_CHANNEL_GUIDELINES: 'Post Guidelines',
  FORM_LABEL_CHANNEL_PERMISSIONS: 'Who can access this channel?',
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
  INVITES_DISABLED_TIP: 'Invites to this server are currently paused.',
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
  OVERWRITE_AUTOCOMPLETE_PLACEHOLDER: 'Role/Member',
  PERMISSIONS_UNSYNCED: 'Permissions not synced with category: **{categoryName}**',
  PERMISSION_HELPDESK: 'Need help with permissions?',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_ADMINISTRATOR: 'Administrator',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_ROW_OWNER: 'Server Owner',
  QUOTE: 'Quote',
  ROLE: 'Role',
  SELF_DENY_PERMISSION_BODY:
    'You cannot deny this permission to **{name}** because it will deny it to you as well. Allow another role or yourself\nbefore trying again.',
  SETTINGS_INVITE_TIP:
    "Here's a list of all active invite links. You can revoke any one or [create one](onCreateInvite).",
  SETTINGS_PERMISSIONS_DELETE_BODY:
    'Are you sure you want to delete **{name}** permissions? This action cannot be undone.',
  SETTINGS_PERMISSIONS_DELETE_TITLE: 'Delete Permission Settings',
  SETTINGS_PERMISSIONS_REMOVE_USER: 'Remove User',
  SPOILER_CHANNEL: 'Spoiler Channel',
  SPOILER_CHANNEL_DESCRIPTION:
    'Mark this channel as containing spoilers, so that plot twists, heavy topics, or other sensitive discussions are hidden until users choose to view.',
  STAGE_CHANNEL_CANNOT_OVERWRITE_PERMISSION: 'This override is currently disabled for Stage channels.',
  SYNC_NOW: 'Sync Now',
});
