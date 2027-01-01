import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { showInboxTip } from '@/shared/lib/inboxTip';

const showError = (text: string) => showToast({ text, variant: 'critical' });

export const sendNow = async (id: string) => {
  try {
    await client.scheduledMessages.sendNow(id);
    showInboxTip({ text: intl.string(t.SCHEDULED_MESSAGES_SUCCESSFULLY_SENT), icon: 'clock' });
  } catch (error) {
    showError(intl.formatToPlainString(t.SCHEDULED_MESSAGES_FAILED_TO_SEND, { error: errorMessage(error) }));
  }
};

export const cancel = async (id: string) => {
  try {
    await client.scheduledMessages.cancel(id);
    showInboxTip({ text: intl.string(t.SCHEDULED_MESSAGES_SUCCESSFULLY_DELETED), icon: 'clock' });
  } catch (error) {
    showError(intl.formatToPlainString(t.SCHEDULED_MESSAGES_FAILED_TO_DELETE, { error: errorMessage(error) }));
  }
};

export const changeContent = async (id: string, content: string) => {
  try {
    await client.scheduledMessages.edit(id, { content });
    showInboxTip({ text: intl.string(t.SCHEDULED_MESSAGES_SUCCESSFULLY_EDITED), icon: 'clock' });
  } catch (error) {
    showError(intl.formatToPlainString(t.SCHEDULED_MESSAGES_FAILED_TO_EDIT, { error: errorMessage(error) }));
  }
};
