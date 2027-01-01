import { intl, t } from '@discord-react/intl';
import { clearUploads, getThreadUploadsId } from '@/features/composer';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { hideThreadPanel } from './threadPanels';

/** Closes the form of a new thread and forgets what's in it. */
export const discardNewThread = (channelId: string) => {
  hideThreadPanel(channelId);
  clearUploads(getThreadUploadsId(channelId));
  client.drafts.clear(channelId, 'thread');
  client.drafts.saveThread(channelId, null);
};

export const discardConfirm = defineConfirm(({ channelId }: { channelId: string }) => ({
  title: intl.string(t.CREATE_THREAD_ALERT_TITLE),
  subtitle: intl.string(t.CREATE_THREAD_ALERT_BODY),
  confirmText: intl.string(t.CREATE_THREAD_ALERT_CTA_EXIT),
  cancelText: intl.string(t.CREATE_THREAD_ALERT_BACK_TO_EDITING),
  confirmVariant: 'critical-primary',
  onConfirm: () => discardNewThread(channelId),
}));
