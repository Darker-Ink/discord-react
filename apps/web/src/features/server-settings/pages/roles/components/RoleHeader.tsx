import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Heading, MoreHorizontalIcon } from 'discord-mana';
import type { RoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleMenu } from '@/features/server-settings/pages/roles/hooks/useRoleMenu';
import type { RoleTab } from '@/features/server-settings/pages/roles/lib/roleView';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import { LegacyLinkNotices } from './LegacyLinkNotices';
import { ManagedNotice } from './ManagedNotice';
import styles from './RoleHeader.module.css';

export interface RoleHeaderProps {
  guild: Guild;
  role: Role;
  tab: RoleTab;
  actions: RoleActions;
  onChangeTab: (tab: RoleTab) => void;
}

const COMPACT_FROM = 10_000;

const formatCount = (count: number) => {
  return count < COMPACT_FROM
    ? String(count)
    : new Intl.NumberFormat(intl.currentLocale, { notation: 'compact', compactDisplay: 'short' }).format(count);
};

/** The name of a role and its tabs. */
export const RoleHeader = ({ guild, role, tab, actions, onChangeTab }: RoleHeaderProps) => {
  const isEveryone = role.id === guild.id;
  const memberCount = useClientStore('memberCounts', (state) => state.roles[guild.id]?.[role.id] ?? 0);
  const { hasMenu, openContextMenu, contextMenu } = useRoleMenu(role, actions);

  const tabs: { id: RoleTab; label: string }[] = [
    { id: 'display', label: intl.string(t.ROLE_EDIT_TAB_DISPLAY) },
    { id: 'permissions', label: intl.string(t.ROLE_EDIT_TAB_PERMISSIONS) },
    { id: 'links', label: intl.string(t.ROLE_EDIT_TAB_VERIFICATION) },
    {
      id: 'members',
      label: isEveryone
        ? intl.string(t.ROLE_EDIT_TAB_MANAGE_MEMBERS)
        : intl.formatToPlainString(t.ROLE_EDIT_TAB_MEMBERS_WITH_LIST, { numMembers: formatCount(memberCount) }),
    },
  ];

  return (
    <>
      <div className={styles.title}>
        <Heading variant="body-md/semibold" color="text-strong" className={styles.name}>
          {intl.format(t.ROLE_EDIT_TITLE_WITH_NAME, { roleName: role.name })}
        </Heading>

        {hasMenu && (
          <Clickable className={styles.menu} aria-label={intl.string(t.MORE_OPTIONS)} onClick={openContextMenu}>
            <MoreHorizontalIcon size="md" color="currentColor" />
          </Clickable>
        )}

        {contextMenu}
      </div>

      <div className={styles.notices}>
        {role.managed && <ManagedNotice guild={guild} role={role} />}
        <LegacyLinkNotices role={role} />
      </div>

      <div
        role="tablist"
        aria-label={intl.string(t.OPTIONS)}
        aria-orientation="horizontal"
        className={styles.tabs}
        onKeyDown={moveTabFocus}
      >
        {tabs.map(({ id, label }) => {
          const isSelected = id === tab;
          const isDisabled = isEveryone && id !== 'permissions';

          return (
            <Clickable
              key={id}
              role="tab"
              aria-selected={isSelected}
              aria-disabled={isDisabled}
              tabIndex={isSelected ? 0 : -1}
              className={clsx(styles.tab, isSelected && styles.selected, isDisabled && styles.disabled)}
              onClick={isDisabled ? undefined : () => onChangeTab(id)}
            >
              {label}
            </Clickable>
          );
        })}
      </div>
    </>
  );
};
