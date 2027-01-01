import type { RecentActivityEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { getClearLabel } from '@/features/recent-activity/lib/describeEntry';
import { clearHistoryModal } from '@/features/recent-activity/lib/openClearHistory';
import { openEntryPrivacy } from '@/features/recent-activity/lib/settingsPages';
import { useConnectItem } from '@/features/recent-activity/hooks/useConnectItem';
import { EntryCard } from './EntryCard';

/** On the user's own profile, where they can make Discord forget it. */
export const OwnerEntryCard = ({ entry }: { entry: RecentActivityEntry }) => {
  const connectItem = useConnectItem(entry);

  return (
    <EntryCard
      entry={entry}
      menuItems={[
        ...(connectItem ? [connectItem] : []),
        <MenuItem
          key="privacy"
          id="manage-privacy"
          label={intl.string(t.USER_ACTIVITY_MANAGE_PRIVACY)}
          action={() => openEntryPrivacy(entry)}
        />,
        <MenuItem
          key="clear"
          id="clear-history"
          color="danger"
          label={getClearLabel(entry)}
          action={() => void clearHistoryModal.open({ entry })}
        />,
      ]}
    />
  );
};
