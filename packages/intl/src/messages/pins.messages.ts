import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './pins' };

export default defineMessages({
  FORM_LABEL_ROLES_PRO_TIP: 'Protip',
  JUMP: 'Jump',
  LOAD_MORE_MESSAGES: 'Load more messages',
  NO_PINS_IN_CHANNEL: "This channel doesn't have any\npinned messages... yet.",
  NO_PINS_IN_DM: "This direct message doesn't have\nany pinned messages... yet.",
  PINNED_MESSAGES: 'Pinned Messages',
  PINNED_MESSAGES_PRO_TIP_BODY_CHANNEL:
    "Users with the 'Pin Messages' permission can pin a message from its context menu.",
  PINNED_MESSAGES_PRO_TIP_BODY_DMS: 'You can pin a message from its context menu.',
  UNPIN_MESSAGE: 'Unpin Message',
});
