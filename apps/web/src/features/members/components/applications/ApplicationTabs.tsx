import type { Guild, JoinRequestStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeaderBar } from 'discord-mana';
import { useMemo } from 'react';
import { FittingPillTabs } from '@/shared/components/PillTabs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ApplicationTabs.module.css';

/** Everyone in the server, or the applications with a status. */
export type MembersTab = 'MEMBERS' | Exclude<JoinRequestStatus, 'STARTED'>;

interface ApplicationTabsProps {
  guild: Guild;
  panelId: string;
  selectedId: MembersTab;
  onSelect: (id: MembersTab) => void;
}

export const ApplicationTabs = ({ guild, panelId, selectedId, onSelect }: ApplicationTabsProps) => {
  const count = useClientStore('applicants', ({ pendingCounts }) => pendingCounts[guild.id] ?? 0);

  const tabs = useMemo((): { id: MembersTab; label: string }[] => {
    return [
      { id: 'MEMBERS', label: intl.string(t.MEMBERS_TAB_ALL_MEMBERS) },
      {
        id: 'SUBMITTED',
        label:
          count > 0
            ? intl.formatToPlainString(t.GUILD_SETTINGS_MEMBER_VERIFICATION_PENDING_COUNT, { count })
            : intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_PENDING),
      },
      { id: 'REJECTED', label: intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_REJECTED) },
      { id: 'APPROVED', label: intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPROVED) },
    ];
  }, [count]);

  return (
    <>
      <HeaderBar.Divider className={styles.divider} />

      <FittingPillTabs
        menuId="members-tabs-overflow-menu"
        panelId={panelId}
        label={intl.string(t.MEMBER_VERIFICATION_MEMBER_APPLICATIONS)}
        tabs={tabs}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </>
  );
};
