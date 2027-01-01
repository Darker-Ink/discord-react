import { InboxTab } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, InboxIcon } from 'discord-mana';
import { FriendRequestsButton } from './FriendRequestsButton';
import { InboxTabs } from './InboxTabs';
import { MarkAllReadButton } from './MarkAllReadButton';
import { MentionFilterButton } from './MentionFilterButton';
import styles from './InboxHeader.module.css';

export const InboxHeader = ({ tab }: { tab: InboxTab }) => (
  <header className={styles.header}>
    <div className={styles.title}>
      <InboxIcon className={styles.icon} color="currentColor" />

      <Heading className={styles.name} variant="body-lg/semibold" color="interactive-text-active">
        {intl.string(t.INBOX)}
      </Heading>

      {tab === InboxTab.UNREADS && <MarkAllReadButton />}
      {tab === InboxTab.MENTIONS && <MentionFilterButton />}
      <FriendRequestsButton />
    </div>

    <InboxTabs tab={tab} />
  </header>
);
