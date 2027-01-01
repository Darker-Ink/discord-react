import { defineMessages } from '@discord/intl';

/** Text for what only this client has, like our own toggles. It's only in English. */
export const meta = { translate: false };

export default defineMessages({
  // Discord's own client has this only in English too.
  BUILD_OVERRIDE_INVALID_BUTTON: 'Invalid',
  RESIZE_SIDEBAR: 'Resize Sidebar',

  // Discord's own, which the translations don't have.
  CALL_TILE_POPOUT_STREAM_TITLE: "{username}'s Stream",
  CALL_UNAVAILABLE: 'Call Unavailable',
  CALL_CHAT_HIDE: 'Hide Chat',
  CALL_CHAT_CHANNEL: 'Voice Chat Text Channel',
  INCOMING_CALL_ELLIPSIS: 'Incoming Call...',
  CONNECTION_STATUS_CHECKING_ROUTE: 'Checking Route',
  CONNECTION_STATUS_DTLS_CONNECTING: 'DTLS Connecting',
  CONNECTION_STATUS_NO_ROUTE_FOUND: 'No Route',
  DEFAULT_DEVICE_SYSTEM: 'System Default',
  DEFAULT_DEVICE_WINDOWS: 'Windows Default',
  GUILD_VERIFICATION_VOICE_NOT_CLAIMED: 'You must claim and verify your account before you can speak in this server.',
  INTERACTION_REQUIRED_BODY:
    'Browsers require user interaction before they will play audio. Just click okay to continue.',
  INTERACTION_REQUIRED_TITLE: 'Interaction Required',
  PUSH_TO_TALK_ACTIVE: 'Push-to-Talk ({keybind}) Active',
  RTC_CONNECTION_STATE_CHECKING_ROUTE:
    'Shields Up! Discord has established a secure connection to your real-time communication server and is attempting to send data.\nIf your browser connection is stuck in this step, check out [this swanky article]({url}) to help resolve the problem.',
  RTC_CONNECTION_STATE_SENDING:
    'Locked and loaded! Discord has established a secure connection to your real-time communication server and is\nattempting to send data.',

  // Our own settings.
  CLIENT_SETTING_ASK_BEFORE_LEAVING: 'Ask before opening links to websites I don’t trust yet',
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
  CLIENT_SETTING_NAMEPLATES_DESCRIPTION: 'Show the backgrounds behind names in the member list and direct messages.',
  CLIENT_SETTING_PROFILE_EFFECTS_DESCRIPTION: "Play the animated effects on people's profiles.",
  CLIENT_SETTING_SERVER_TAGS: 'Server tags',
  CLIENT_SETTING_SERVER_TAGS_DESCRIPTION: "Show the server tag next to people's names.",
  CLIENT_SETTINGS: 'Inkcord',
  CLIENT_SETTINGS_CONFIRMATIONS: 'Confirmations',
  CLIENT_SETTINGS_CONFIRMATIONS_DESCRIPTION: 'Ask before doing these.',
  CLIENT_SETTINGS_EXTRAS: 'Extras',
  CLIENT_SETTINGS_PROFILES: 'Profiles and names',
});
