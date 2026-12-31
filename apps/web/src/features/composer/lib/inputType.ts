import { ChatInputTypes, type ChatInputType } from 'discord-mana';

/** Discord's chat bar without the buttons for what we don't have. */
export const MESSAGE_INPUT: ChatInputType = {
  ...ChatInputTypes.NORMAL,
  attachments: false,
  commands: undefined,
  gifs: undefined,
  gifts: undefined,
  stickers: undefined,
  upsellLongMessages: undefined,

  // Sending never waits, so the gray would only flash.
  submit: { ...ChatInputTypes.NORMAL.submit, useDisabledStylesOnSubmit: false },
};

/** Saving nothing is a way to delete a message, so it has to be allowed. */
export const EDIT_INPUT: ChatInputType = {
  ...ChatInputTypes.EDIT,
  submit: { ...ChatInputTypes.EDIT.submit, allowEmptyMessage: true },
};
