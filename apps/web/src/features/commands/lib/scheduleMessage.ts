import { APIError, ErrorCode, InboxTab, getScheduledMessageLimit, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { messageModals } from '@/features/message-modals';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { openInbox } from '@/shared/lib/inbox';
import { showInboxTip } from '@/shared/lib/inboxTip';

const explainFailure = (error: unknown) => {
  if (error instanceof APIError && error.code === ErrorCode.TooManyScheduledMessages) {
    void messageModals.scheduledMessageLimit.open({
      max: getScheduledMessageLimit(client.stores.currentUser.getState().user),
      onManage: () => openInbox(InboxTab.SCHEDULED),
    });
  } else {
    showToast({
      text: intl.formatToPlainString(t.SCHEDULED_MESSAGES_FAILED_TO_CREATE, { error: errorMessage(error) }),
      variant: 'critical',
    });
  }
};

/** Asks when the message should be sent, and lets Discord send it then. */
export const scheduleMessage = ({ id }: Channel, content: string) => {
  const schedule = async (date: Date) => {
    const timestamp = date.getTime();
    const { error } = await client.scheduledMessages.schedule(id, { content }, timestamp);

    if (error) {
      explainFailure(error.cause);
    } else {
      showInboxTip({
        text: intl.formatToPlainString(t.SCHEDULED_MESSAGES_SUCCESSFULLY_CREATED, { timestamp }),
        icon: 'clock',
      });
    }
  };

  void messageModals.scheduleMessage.open({ onSchedule: (date) => void schedule(date) });
};
