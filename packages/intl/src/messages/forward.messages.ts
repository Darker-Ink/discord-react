import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './forward' };

export default defineMessages({
  A11Y_FORWARD_RECIPIENT_ADDED:
    'Added {name}. {count, plural, =0 {No recipients selected} one {# recipient selected} other {# recipients selected}}.',
  A11Y_FORWARD_RECIPIENT_REMOVED:
    'Removed {name}. {count, plural, =0 {No recipients selected} one {# recipient selected} other {# recipients selected}}.',
  A11Y_FORWARD_SEND_BUTTON: 'Send to {names}',
  ITEM_SELECTED_FROM_LIST_A11Y_LABEL: '{text}, selected',
  MESSAGES_FORWARD_MAX_DESTINATION_COUNT: 'Maximum {count, number} places at once.',
  MESSAGES_SEND_SEPARATELY: 'Send ({count, number})',
  MESSAGE_ACTION_FORWARD_TO: 'Forward To',
  MESSAGE_CHANNEL_ATTACHMENTS_DISABLED: 'Attachments are disabled in this channel.',
  MESSAGE_CHANNEL_EMBEDS_DISABLED: 'Embeds are disabled in this channel.',
  MESSAGE_CHANNEL_EXTERNAL_STICKERS_DISABLED: 'External stickers are disabled in this channel.',
  MESSAGE_CHANNEL_VOICE_MESSAGES_DISABLED: 'Voice messages are disabled in this channel.',
  MESSAGE_FORWARDING_NSFW_NOT_ALLOWED: 'Messages cannot be forwarded from age-restricted to unrestricted channels.',
  MESSAGE_FORWARD_FAILED: 'Forward Failed',
  MESSAGE_FORWARD_FAILED_BODY:
    'The message could not be forwarded to the following {count, plural, one {location} other {locations}}:',
  MESSAGE_FORWARD_SLOWMODE_WARNING:
    'The message you added will not be sent to slowmode {count, plural, one {channel} other {channels}}: {channelNames}.',
  MESSAGE_FORWARD_SUBTITLE: 'Select where you want to share this message.',
  NUM_ATTACHMENTS: '{count, plural, one {# file} other {# files}}',
  NUM_IMAGES: '{count, plural, one {# image} other {# images}}',
  NUM_IMAGES_VIDEOS:
    '{image_count, plural, one {# image} other {# images}}, {video_count, plural, one {# video} other {# videos}}',
  NUM_VIDEOS: '{count, plural, one {# video} other {# videos}}',
  USER_SUMMARY_MANY: '{first}, {second}, {third}, and {count, plural, one {# other} other {# others}}',
  USER_SUMMARY_ONE: '{first}',
  USER_SUMMARY_THREE: '{first}, {second}, {third}',
});
