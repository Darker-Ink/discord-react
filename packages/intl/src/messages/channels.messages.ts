import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channels' };

export default defineMessages({
  CATEGORY_NAME: 'Category Name',
  CATEGORY_NAME_PLACEHOLDER: 'New Category',
  CHANNEL_NAME_PLACEHOLDER: 'new-channel',
  CHANNEL_PERMISSIONS_ADD_MODERATOR_TITLE: 'Add Stage moderators',
  CHANNEL_PERMISSIONS_PRIVATE_CATEGORY_DESCRIPTION:
    'By making a category private, only select members and roles will be able to view this category. Linked channels in this category will automatically match to this setting.',
  CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION_NEW:
    'Only selected members and roles will be able to view this channel.',
  CHANNEL_TYPE: 'Channel Type',
  CLONE_CHANNEL: 'Duplicate Channel',
  CLONE_CHANNEL_HELP: 'A new channel will be created with the same permissions, user limit and bitrate as **{name}**.',
  CREATE_CATEGORY: 'Create Category',
  CREATE_CHANNEL: 'Create Channel',
  CREATE_MEDIA_CHANNEL_DESCRIPTION: 'Share videos, photos, and files with your members.',
  CREATE_NEWS_CHANNEL_DESCRIPTION: 'Important updates for people in and out of the server',
  CREATE_STAGE_CHANNEL_DESCRIPTION: 'Host events, panels, and Q&As for an audience',
  CREATE_TEXT_CHANNEL_DESCRIPTION: 'Send messages, images, GIFs, emoji, opinions, and puns',
  CREATE_VOICE_CHANNEL_DESCRIPTION: 'Hang out together with voice, video, and screen share',
  FORM_HELP_NEWS:
    'Users can Follow this channel in their own servers. Posts you "Publish" from this channel will appear in those servers. [Learn more.]({documentationLink})',
  FORM_LABEL_CHANNEL_NAME: 'Channel Name',
  FORUM_CHANNEL_DESCRIPTION: 'Create a space for organized discussions',
  FORUM_CHANNEL_NAME_NOTE:
    'Setting a clear title and specific purpose on your forum helps your members engage more! $[See Examples](forumUpsellHook)',
  FORUM_CHANNEL_NAME_PLACEHOLDER: 'forum-discussion',
  FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_ERROR: 'Failed to save default reaction',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_ERROR: 'Failed to save permission change.',
  FORUM_CHANNEL_TYPE: 'Forum',
  FORUM_TAG_EDIT_RESET_LABEL: "reset tag's emoji and name",
  GUILD_PROFILE_ANNOUNCEMENT_CHANNEL_DISCLAIMER:
    'By creating an announcement channel, your server profile will be visible to others outside your server members. You can control Profile privacy in Server Settings > Profile.',
  IN_CATEGORY: 'in {categoryName}',
  MEDIA_CHANNEL_TYPE: 'Media',
  NEWS_CHANNEL_TYPE: 'Announcement',
  PRIVATE_CATEGORY: 'Private Category',
  PRIVATE_CATEGORY_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private category.',
  PRIVATE_CHANNEL: 'Private Channel',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_NO_ROLES: "You haven't created any roles yet",
  PRIVATE_TEXT_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** permission required to create this private channel.',
  PRIVATE_VOICE_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private channel.',
  STAGE_VOICE_CHANNEL_TYPE: 'Stage',
  TEXT_CHANNEL_TYPE: 'Text',
  VOICE_CHANNEL_TYPE: 'Voice',
});
