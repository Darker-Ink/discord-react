import { defineMessages } from '@discord/intl';

/** Text for what only this client has, like our own toggles. It's only in English. */
export const meta = { translate: false };

export default defineMessages({
  // Discord has these, but they're missing in its list of messages.
  GUILD_PRODUCT_PURCHASE_THANK_YOU_CARD_TEXT: 'Thank you,\n$[{username}](usernameHook)',
  COMMANDS_NO_PERMISSION: "You don't have permission to use any commands from **{applicationName}**",
  EMOJI_MATCHING: 'Emoji matching **{prefix}**',
  GUILD_SETTINGS_SOUNDBOARD_DELETE_SOUND_BODY:
    'Are you sure you want to delete **{soundName}**? This action cannot be undone.',
  GUILD_STICKER_INVALID_FILE: 'Invalid sticker file',
  BEGINNING_CHANNEL_DESCRIPTION: 'This is the start of the {channelName} channel. $[](topicHook)',
  BUILD_OVERRIDE_INCOMPATIBLE_CLIENT: '{releaseChannel} client only',
  BUILD_OVERRIDE_INCOMPATIBLE_TARGETS: 'This build override is only valid for targets: {requestedTargets}',
  BUTTON_LINK_ACTIONS: 'Button Link Actions',
  KEY_BACKSPACE: 'Backspace',
  KEY_ENTER: 'Enter',
  KEY_ESCAPE: 'Esc',
  KEY_SHIFT: 'Shift',
  OBSCURED_CONTENT: 'Obscured content',
  OPEN_THREAD_BUTTON: 'Open Thread Button',
  USER_PROFILE_MUTUAL_FRIENDS_PLACEHOLDER: 'Mutual Friends',

  // Discord's own client has this only in English too.
  BUILD_OVERRIDE_INVALID_BUTTON: 'Invalid',
  RESIZE_SIDEBAR: 'Resize Sidebar',

  // Our own settings.
  CLIENT_SETTING_ASK_BEFORE_LEAVING: 'Ask before opening links to websites I don’t trust yet',
  CLIENT_SETTING_AVATAR_DECORATIONS: 'Avatar decorations',
  CLIENT_SETTING_AVATAR_DECORATIONS_DESCRIPTION: "Show the decorations around people's avatars.",
  CLIENT_SETTING_COLOR_THEMES: 'Color themes without Nitro',
  CLIENT_SETTING_COLOR_THEMES_DESCRIPTION:
    'They stay on this device. With Nitro you have them everywhere, also with this off.',
  CLIENT_SETTING_CONFIRM_HIDE_CAMERA: 'Hiding my own camera',
  CLIENT_SETTING_CONFIRM_HIDE_STREAM: 'Hiding my own stream',
  CLIENT_SETTING_CONFIRM_MARK_ALL_AS_READ: 'Marking everything as read',
  CLIENT_SETTING_CONFIRM_NOT_SPAM: 'Marking a message as not spam',
  CLIENT_SETTING_CONFIRM_OPEN_IN_BROWSER: 'Opening a link from another app in my browser',
  CLIENT_SETTING_CONFIRM_RESOLVE_REPORT: 'Resolving a flagged message',
  CLIENT_SETTING_CONFIRM_START_CALL: 'Starting a call',
  CLIENT_SETTING_CONFIRM_SWITCH_VOICE: 'Leaving a voice channel to join another',
  CLIENT_SETTING_DISPLAY_NAME_STYLES_DESCRIPTION: 'Show names in the fonts, colors and effects people picked.',
  CLIENT_SETTING_NAMEPLATES: 'Nameplates',
  CLIENT_SETTING_NAMEPLATES_DESCRIPTION: 'Show the backgrounds behind names in the member list and direct messages.',
  CLIENT_SETTING_PROFILE_EFFECTS: 'Profile effects',
  CLIENT_SETTING_PROFILE_EFFECTS_DESCRIPTION: "Play the animated effects on people's profiles.",
  CLIENT_SETTING_SERVER_TAGS: 'Server tags',
  CLIENT_SETTING_SERVER_TAGS_DESCRIPTION: "Show the server tag next to people's names.",
  CLIENT_SETTINGS_CONFIRMATIONS: 'Confirmations',
  CLIENT_SETTINGS_CONFIRMATIONS_DESCRIPTION: 'Ask before doing these.',
  CLIENT_SETTINGS_LINKS: 'Links',
  CLIENT_SETTINGS_PROFILES: 'Profiles and names',
});
