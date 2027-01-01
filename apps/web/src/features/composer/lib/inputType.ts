import { ChatInputTypes, type ChatInputType } from 'discord-mana';

/** Discord's chat bar without what it wants to sell. */
export const MESSAGE_INPUT: ChatInputType = {
  ...ChatInputTypes.NORMAL,
  gifts: undefined,
  upsellLongMessages: undefined,

  // Sending never waits, so the gray would only flash.
  // Files can go without text.
  submit: { ...ChatInputTypes.NORMAL.submit, useDisabledStylesOnSubmit: false, allowEmptyMessage: true },
};

/** Saving nothing is a way to delete a message, so it has to be allowed. */
export const EDIT_INPUT: ChatInputType = {
  ...ChatInputTypes.EDIT,
  submit: { ...ChatInputTypes.EDIT.submit, allowEmptyMessage: true },
};

/** On a profile. */
export const DIRECT_MESSAGE_INPUT: ChatInputType = ChatInputTypes.USER_PROFILE;

/** For the first message of a thread. Files can only be pasted or dropped there, and they go above it. */
export const THREAD_INPUT: ChatInputType = {
  ...ChatInputTypes.THREAD_CREATION,
  attachments: undefined,
  upsellLongMessages: undefined,
};

/** The first message of a post in a forum. The form has the buttons. */
export const POST_INPUT: ChatInputType = ChatInputTypes.CREATE_FORUM_POST;
