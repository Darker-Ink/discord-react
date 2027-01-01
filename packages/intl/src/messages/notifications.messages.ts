import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './notifications' };

export default defineMessages({
  DESKTOP_NOTIFICATIONS_ENABLE: 'Enable Desktop Notifications',
  DESKTOP_NOTIFICATIONS_ENABLE_BODY:
    "If you're looking for per-channel or per-server notifications, right-click the desired server icon and select Notification Settings.",
  DISABLE_ALL_NOTIFICATION_SOUNDS_DESCRIPTION:
    'Disables all notification sounds, including voice & video sound effects. Your individual sound preferences will be saved and restored if you turn this on.',
  FORUM_CHANNEL_THREAD_CREATED_PUSH_BODY_MOBILE: '{channelName} - Posted by {userUsername}',
  FORUM_CHANNEL_THREAD_CREATED_PUSH_TITLE_MOBILE: '{guildName} (#{channelName})',
  GUILD_SCHEDULED_EVENT_EXTERNAL_START_BODY: '"{topic}". Join in!',
  GUILD_SCHEDULED_EVENT_STAGE_START_BODY: '"{topic}" with {username}. Join in!',
  GUILD_SCHEDULED_EVENT_STAGE_START_TITLE: 'Your event is starting in {guildName}',
  MESSAGE_FORWARDED_NOTIFICATION_BODY: 'Forwarded a message',
  MESSAGE_REMINDER_DESKTOP_NOTIFICATION_TITLE: '⏰ Reminder Due',
  NOTIFICATIONS: 'Notifications',
  NOTIFICATIONS_ENABLED_GREETING: 'Swoosh. Notifications are a go!',
  NOTIFICATION_BODY_ATTACHMENT: 'Uploaded {filename}',
  NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_JOIN: '{user} invited you to play {game}',
  NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_JOIN_REQUEST: '{user} has requested an invite to {game}',
  NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_LISTEN: '{user} invited you to listen on Spotify',
  NOTIFICATION_MESSAGE_CREATE_GROUP_DM_ACTIVITY_JOIN: '{user} invited the group to play {game}',
  NOTIFICATION_MESSAGE_CREATE_GROUP_DM_ACTIVITY_LISTEN: '{user} invited the group to listen on Spotify',
  NOTIFICATION_MESSAGE_CREATE_GUILD_ACTIVITY_JOIN: '{user} invited the channel to play {game}',
  NOTIFICATION_MESSAGE_CREATE_GUILD_ACTIVITY_LISTEN: '{user} invited the channel to listen on Spotify',
  NOTIFICATION_SOUNDS: 'Sounds',
  NOTIFICATION_TITLE_DISCORD: 'Discord',
  POLL_RESULTS_NOTIFICATION: 'The poll {question} has closed',
  POLL_SENT_NOTIFICATION: '[poll] {question}',
  SOUND_DISABLE_ALL: 'Disable All Notification Sounds',
  STAGE_SPEAK_INVITE_PUSH_NOTIFICATION: 'You have been invited to speak in {channelName} about {channelTopic}.',
  STAGE_START_PUSH_NOTIFICATION_BODY: '{username}: @everyone "{topic}" is starting. Listen in!',
  STAGE_START_PUSH_NOTIFICATION_TITLE: '{guildName} is hosting a live Stage',
  STICKER_NOTIFICATION_BODY: 'Sent a sticker: {stickerName}',
  THREAD_STARTER_MESSAGE_NOTIFICATION: '{username} started a thread, "{threadName}"',
  USER_SETTINGS_CURRENT_CHANNEL_NOTIFICATION_SETTING: 'New Message in the channel I’m currently reading',
  USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_BODY: 'Shows a red badge on the app icon when you have unread messages.',
  USER_SETTINGS_NOTIFICATIONS_SHOW_BADGE_LABEL: 'Enable Unread Message Badge',
  USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_BODY: 'Flashes the app in your taskbar when you have new notifications.',
  USER_SETTINGS_NOTIFICATIONS_SHOW_FLASH_LABEL: 'Enable Taskbar Flashing',
  VOICE_MESSAGES_SENT_NOTIFICATION: 'Sent a voice message',
});
