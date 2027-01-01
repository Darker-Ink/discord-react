import { InboxTab } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useOverdue } from '@/features/inbox/hooks/useOverdue';
import { BrandTabs } from '@/shared/components/BrandTabs';
import { client } from '@/shared/lib/client';
import styles from './InboxTabs.module.css';

export const InboxTabs = ({ tab }: { tab: InboxTab }) => {
  const { length: count } = useOverdue();
  const reminders = intl.string(t.FOR_LATER_TAB_REMINDERS);

  return (
    <BrandTabs
      className={styles.tabs}
      tabClassName={styles.tab}
      selected={tab}
      onSelect={(id) => client.settings.set('inboxTab', id)}
      tabs={[
        { id: InboxTab.UNREADS, label: intl.string(t.UNREADS_TAB_LABEL) },
        { id: InboxTab.MENTIONS, label: intl.string(t.MENTIONS) },
        { id: InboxTab.BOOKMARKS, label: intl.string(t.FOR_LATER) },
        {
          id: InboxTab.REMINDERS,
          label: count > 0 ? intl.formatToPlainString(t.FOR_LATER_TAB_REMINDERS_COUNT, { count }) : reminders,
          'aria-label': reminders,
        },
        { id: InboxTab.SCHEDULED, label: intl.string(t.SCHEDULED) },
      ]}
    />
  );
};
