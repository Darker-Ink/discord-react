import { defineMessages } from '@discord/intl';

/** Text for what only this client has, like our own toggles. It's only in English. */
export const meta = { translate: false };

export default defineMessages({
  // Discord has these, but they're missing in its list of messages.
  KEY_BACKSPACE: 'Backspace',
  KEY_ENTER: 'Enter',
  KEY_ESCAPE: 'Esc',
  KEY_SHIFT: 'Shift',
});
