import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { EnvelopeIcon, HeaderBar } from 'discord-mana';
import { useCallback, useId, useState } from 'react';
import { ThreadPanelFrame } from '@/features/threads';
import { PillTabs } from '@/shared/components/PillTabs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import styles from './MessageRequestsScreen.module.css';
import { RequestList, type RequestKind } from './RequestList';
import { RequestPanel } from './RequestPanel';

/** Conversations that other people started, before the user answers them. */
export const MessageRequestsScreen = () => {
  const panelId = useId();
  const [kind, setKind] = useState<RequestKind>('requests');
  const [openId, setOpenId] = useState<string | null>(null);
  const close = useCallback(() => setOpenId(null), []);
  const spamCount = useClientStore('privateChannels', ({ spamIds }) => spamIds.length);
  const open = useChannel(openId);
  const title = intl.string(t.MESSAGE_REQUESTS);

  usePageTitle({ location: title });

  return (
    <>
      <main className={clsx(styles.screen, open && styles.hasPanel)} aria-label={title}>
        <HeaderBar toolbar={<></>}>
          <HeaderBar.Icon icon={EnvelopeIcon} aria-hidden />
          <HeaderBar.Title>{title}</HeaderBar.Title>
          <HeaderBar.Divider />

          <PillTabs
            panelId={panelId}
            label={title}
            tabs={[
              { id: 'requests', label: intl.string(t.MESSAGE_REQUESTS_REQUESTS_TAB_TITLE) },
              {
                id: 'spam',
                label:
                  spamCount === 0
                    ? intl.string(t.MESSAGE_REQUESTS_SPAM_TAB_TITLE)
                    : intl.formatToPlainString(t.MESSAGE_REQUESTS_SPAM_TAB_TITLE_WITH_COUNT, { count: spamCount }),
              },
            ]}
            selectedId={kind}
            onSelect={setKind}
          />
        </HeaderBar>

        <div id={panelId} className={styles.body} role="tabpanel" tabIndex={-1}>
          <RequestList key={kind} kind={kind} openId={openId} onOpen={setOpenId} />
        </div>
      </main>

      {open && (
        <ThreadPanelFrame kind="messageRequest">
          <RequestPanel key={open.id} channel={open} onClose={close} />
        </ThreadPanelFrame>
      )}
    </>
  );
};
