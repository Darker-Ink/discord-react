import { InboxTab } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Dialog } from 'discord-mana';
import { useEffect, type ComponentType } from 'react';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { client } from '@/shared/lib/client';
import { closeInbox } from '@/shared/lib/inbox';
import { InboxError } from './InboxError';
import { InboxHeader } from './InboxHeader';
import { MentionsTab } from './MentionsTab';
import { BookmarksTab, RemindersTab } from './SavedMessagesTab';
import { ScheduledTab } from './ScheduledTab';
import { UnreadsTab } from './UnreadsTab';
import styles from './InboxPopout.module.css';

/** The account can have a tab that only phones have. */
const TABS: Partial<Record<InboxTab, ComponentType>> = {
  [InboxTab.MENTIONS]: MentionsTab,
  [InboxTab.BOOKMARKS]: BookmarksTab,
  [InboxTab.REMINDERS]: RemindersTab,
  [InboxTab.SCHEDULED]: ScheduledTab,
};

export const InboxPopout = () => {
  const savedTab = useAccountSetting('inboxTab');
  const tab = savedTab in TABS ? savedTab : InboxTab.UNREADS;
  const Content = TABS[tab] ?? UnreadsTab;

  // What it shows is from before the connection was lost.
  useEffect(() => client.subscribe('READY', closeInbox), []);

  return (
    <Dialog className={styles.popout} aria-label={intl.string(t.INBOX)}>
      <ErrorBoundary fallback={<InboxError />}>
        <InboxHeader tab={tab} />
        <Content key={tab} />
      </ErrorBoundary>
    </Dialog>
  );
};
