import { defineMessages } from '@discord/intl';

/** Text for what only this client has, like our own toggles. It's only in English. */
export const meta = { translate: false };

export default defineMessages({
  TITLE_BAR_MAXIMIZE_WINDOW: 'Maximize',

  // Discord's own client has this only in English too.
  BUILD_OVERRIDE_INVALID_BUTTON: 'Invalid',
  RESIZE_SIDEBAR: 'Resize Sidebar',

  // Discord has it in its client, but not in the list that the others come from.
  SORTABLE_KEYBOARD_HINT: '$[Ctrl/Cmd + D](keysHook) to reorder',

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
  CLIENT_SETTINGS: 'Inkcord',
  CLIENT_SETTINGS_CONFIRMATIONS: 'Confirmations',
  CLIENT_SETTINGS_CONFIRMATIONS_DESCRIPTION: 'Ask before doing these.',
  CLIENT_SETTINGS_EXTRAS: 'Extras',
  CLIENT_SETTINGS_LINKS: 'Links',
  CLIENT_SETTINGS_PROFILES: 'Profiles and names',
});
