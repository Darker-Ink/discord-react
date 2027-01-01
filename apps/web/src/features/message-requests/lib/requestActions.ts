import type { Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { closeConversation } from '@/features/dms';
import { messageModals, openReportFirstMessage } from '@/features/message-modals';
import { reportNotSpam } from '@/features/users';
import { client } from '@/shared/lib/client';

const showError = (text: string) => showToast({ text, variant: 'critical' });

/** Both give back whether it worked, after saying so when it didn't. */
const attempt = async (action: () => Promise<unknown>, errorText: string) => {
  try {
    await action();

    return true;
  } catch {
    showError(errorText);

    return false;
  }
};

export const acceptRequest = (channelId: string, isSpam: boolean) => {
  return attempt(
    () => client.privateChannels.acceptRequest(channelId),
    intl.string(isSpam ? t.MESSAGE_REQUESTS_SPAM_ERROR_ALERT_TITLE : t.MESSAGE_REQUEST_REQUEST_ERROR_ALERT_TITLE),
  );
};

export const ignoreRequest = (channelId: string) => {
  return attempt(
    () => client.privateChannels.rejectRequest(channelId),
    intl.string(t.MESSAGE_REQUEST_REQUEST_ERROR_ALERT_TITLE),
  );
};

/** Asks first, and whether Discord may learn from the message. */
export const markNotSpam = (channelId: string, message: Message | null | undefined, onAccept: () => void) => {
  const confirm = async (shouldForward: boolean) => {
    if (shouldForward && message) {
      void reportNotSpam(message);
    }

    if (await acceptRequest(channelId, true)) {
      onAccept();
    }
  };

  return messageModals.notSpam.open({ onConfirm: (shouldForward) => void confirm(shouldForward) });
};

/** The conversation is gone after the report. */
export const reportSpam = (message: Message) => {
  return openReportFirstMessage(message, () => void closeConversation(message.channel_id));
};
