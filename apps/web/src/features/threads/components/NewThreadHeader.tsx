import { intl, t } from '@discord-react/intl';
import { HeaderBar, ThreadIcon, XSmallIcon } from 'discord-mana';
import { getThreadUploadsId, useUploads } from '@/features/composer';
import { discardConfirm, discardNewThread } from '@/features/threads/lib/newThreadConfirm';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Closing it asks first when something would be lost. */
export const NewThreadHeader = ({ channelId }: { channelId: string }) => {
  const hasUploads = useUploads(getThreadUploadsId(channelId)).length > 0;

  const hasText = useClientStore('drafts', ({ drafts, threads }) => {
    return Boolean(threads[channelId]?.name || drafts[channelId]?.thread?.text.trim());
  });

  const close = () => {
    if (hasUploads || hasText) {
      void discardConfirm.open({ channelId });
    } else {
      discardNewThread(channelId);
    }
  };

  return (
    <HeaderBar toolbar={<HeaderBar.Icon icon={XSmallIcon} tooltip={intl.string(t.CLOSE)} onClick={close} />}>
      <HeaderBar.Icon icon={ThreadIcon} disabled aria-label={intl.string(t.THREAD)} />
      <HeaderBar.Title>{intl.string(t.NEW_THREAD)}</HeaderBar.Title>
    </HeaderBar>
  );
};
