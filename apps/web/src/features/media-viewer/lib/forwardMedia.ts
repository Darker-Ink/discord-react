import type { Message } from '@discord/core';
import { closeModal, MEDIA_VIEWER_MODAL_KEY, type MediaSourceMetadata } from 'discord-mana';
import { openForward } from '@/features/message-modals';

type Identifier = NonNullable<MediaSourceMetadata['identifier']>;

const getSelection = (identifier: Identifier) => {
  return 'attachmentId' in identifier
    ? { attachmentIds: [String(identifier.attachmentId)] }
    : { embedIndices: [Number(identifier.embedIndex ?? 0)] };
};

/** Forwards only the picture that's shown, not the rest of its message. The viewer stays open until it's sent. */
export const forwardMedia = (message: unknown, identifier: Identifier) => {
  void openForward(message as Message, getSelection(identifier), () => void closeModal(MEDIA_VIEWER_MODAL_KEY));
};
