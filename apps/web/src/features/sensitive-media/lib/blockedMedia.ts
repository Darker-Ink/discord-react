import { APIError, createSnowflake, DAY, ErrorCode, getSnowflakeTime, type MessageReference } from '@discord/core';
import type { APIAttachment } from 'discord-mana';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { messageModals } from '@/features/message-modals';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

interface BlockedMedia {
  attachments: APIAttachment[];
  isReported: boolean;
}

/** Later, Discord doesn't look at it again. */
const REPORT_TIME = 14 * DAY;

/** What Discord didn't let the user send, by the message that says so. */
const store = createStore<Record<string, BlockedMedia>>()(() => ({}));

clearOnLogout(store);

const canReport = (messageId: string, blocked: BlockedMedia | undefined): blocked is BlockedMedia => {
  return blocked !== undefined && !blocked.isReported && Date.now() - getSnowflakeTime(messageId) < REPORT_TIME;
};

/** The files that Discord thinks are sensitive, when it stopped the user from sending them. */
export const getBlockedFiles = (error: unknown) => {
  const body = error instanceof APIError && error.code === ErrorCode.ExplicitContent ? error.body : null;

  return (body?.attachments as APIAttachment[] | undefined) ?? [];
};

export const addBlockedMedia = (messageId: string, attachments: APIAttachment[]) => {
  store.setState({ [messageId]: { attachments, isReported: false } });
};

export const isAboutBlockedMedia = (messageId: string) => messageId in store.getState();

/** Whether the user can still say that the files are fine. */
export const useCanReportBlockedMedia = (messageId: string) => {
  return canReport(
    messageId,
    useStore(store, (all) => all[messageId]),
  );
};

export const reportBlockedMedia = (message: MessageReference) => {
  const blocked = store.getState()[message.id];

  if (!canReport(message.id, blocked)) {
    void messageModals.tooLateToMarkAsNotSensitive.open();

    return;
  }

  void messageModals.markAsNotSensitive.open({
    message,
    attachments: blocked.attachments,
    isOwnUpload: true,
    onReported: () => store.setState({ [message.id]: { ...blocked, isReported: true } }),
  });
};

/** For what isn't sent from the message box, like a new post. There's no message about it. */
export const explainBlockedMedia = (channelId: string, attachments: APIAttachment[]) => {
  const message = { id: createSnowflake(), channel_id: channelId };

  addBlockedMedia(message.id, attachments);
  void messageModals.uploadBlocked.open({ onReportMistake: () => reportBlockedMedia(message) });
};
