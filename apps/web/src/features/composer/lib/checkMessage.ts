import { getMessageLimit, type Channel } from '@discord/core';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { getCooldownEnd } from './lastSent';
import { uploadAsFile } from './uploads';

export type SendProblem = 'empty' | 'too-long' | 'slow-mode' | 'too-fast';

interface MessageDraft {
  content: string;
  hasFiles: boolean;
  maxLength: number;

  /** Slow mode doesn't count for them. */
  isImmune: boolean;
}

/** Why it can't be sent, checked in the order Discord does it. */
export const findSendProblem = (channel: Channel, draft: MessageDraft): SendProblem | null => {
  const { content, hasFiles, maxLength, isImmune } = draft;

  if (content === '' && !hasFiles) {
    return 'empty';
  }

  if (content.length > maxLength) {
    return 'too-long';
  }

  if (!isImmune && getCooldownEnd(channel) > Date.now()) {
    return 'slow-mode';
  }

  return client.messages.isQueueFull() ? 'too-fast' : null;
};

interface TooLongOptions {
  channelId: string;
  content: string;
  maxLength: number;
  onUploaded: () => void;
}

/** Offers to send it as a file, except with Nitro. */
export const explainTooLong = ({ channelId, content, maxLength, onUploaded }: TooLongOptions) => {
  if (maxLength > getMessageLimit(null)) {
    void messageModals.messageTooLongForNitro.open({ length: content.length, maxLength });

    return;
  }

  void messageModals.messageTooLong.open({
    maxLength,

    onUploadAsFile: () => {
      uploadAsFile(channelId, content);
      onUploaded();
    },
  });
};
