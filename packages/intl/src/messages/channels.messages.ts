import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channels' };

export default defineMessages({
  FORM_HELP_NEWS:
    'Users can Follow this channel in their own servers. Posts you "Publish" from this channel will appear in those servers. [Learn more.]({documentationLink})',
  FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_ERROR: 'Failed to save default reaction',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_ERROR: 'Failed to save permission change.',
  FORUM_TAG_EDIT_RESET_LABEL: "reset tag's emoji and name",
  GUILD_PROFILE_ANNOUNCEMENT_CHANNEL_DISCLAIMER:
    'By creating an announcement channel, your server profile will be visible to others outside your server members. You can control Profile privacy in Server Settings > Profile.',
  PRIVATE_CATEGORY_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private category.',
  PRIVATE_TEXT_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** permission required to create this private channel.',
  PRIVATE_VOICE_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private channel.',
});
