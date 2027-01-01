import { defineMessages } from '@discord/intl';

/** Text for what only this client has, like our own toggles. It's only in English. */
export const meta = { translate: false };

export default defineMessages({
  // Discord has these, but they're missing in its list of messages.
  GUILD_PRODUCT_PURCHASE_THANK_YOU_CARD_TEXT: 'Thank you,\n$[{username}](usernameHook)',
  GUILD_SETTINGS_SOUNDBOARD_DELETE_SOUND_BODY:
    'Are you sure you want to delete **{soundName}**? This action cannot be undone.',
  GUILD_STICKER_INVALID_FILE: 'Invalid sticker file',
  BEGINNING_CHANNEL_DESCRIPTION: 'This is the start of the {channelName} channel. $[](topicHook)',
  BUTTON_LINK_ACTIONS: 'Button Link Actions',
  KEY_BACKSPACE: 'Backspace',
  KEY_ENTER: 'Enter',
  KEY_ESCAPE: 'Esc',
  KEY_SHIFT: 'Shift',
  OPEN_THREAD_BUTTON: 'Open Thread Button',
});
