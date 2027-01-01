import { moveItem, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { AdvancedScrollerThin, ArrowLargeLeftIcon, Clickable, PlusSmallIcon, Text, Tooltip } from 'discord-mana';
import { useState } from 'react';
import type { RoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleLock } from '@/features/server-settings/pages/roles/hooks/useRoleLock';
import { roleOrderDraft } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { useSortable } from '@/shared/components/Sortable';
import { RoleSidebarItem } from './RoleSidebarItem';
import styles from './RoleSidebar.module.css';

interface RoleSidebarProps {
  guild: Guild;
  roles: Role[];
  selectedId: string;
  actions: RoleActions;
  onSelect: (roleId: string) => void;
  onBack: () => void;
  onCreate: () => void;
}

export const RoleSidebar = ({ guild, roles, selectedId, actions, onSelect, onBack, onCreate }: RoleSidebarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const getLock = useRoleLock(guild);

  const sortable = useSortable({
    count: roles.length,
    onMove: (from, to) => roleOrderDraft.change({ order: moveItem(roles, from, to).map(({ id }) => id) }),
  });

  return (
    <div className={styles.sidebar}>
      <div className={clsx(styles.header, isScrolled && styles.raised)}>
        <Clickable className={styles.back} onClick={onBack}>
          <ArrowLargeLeftIcon size="md" color="currentColor" />

          <Text variant="body-md/semibold" color="none">
            {intl.string(t.BACK)}
          </Text>
        </Clickable>

        <Tooltip text={intl.string(t.GUILD_SETTINGS_ACTION_FILTER_ROLE_CREATE)}>
          <Clickable
            className={styles.add}
            aria-label={intl.string(t.GUILD_SETTINGS_ACTION_FILTER_ROLE_CREATE)}
            onClick={onCreate}
          >
            <PlusSmallIcon size="custom" color="currentColor" width={20} height={20} />
          </Clickable>
        </Tooltip>
      </div>

      <AdvancedScrollerThin
        className={styles.list}
        onScroll={(event) => setIsScrolled(event.currentTarget.scrollTop > 0)}
      >
        <div role="tablist" aria-orientation="vertical">
          {roles.map((role, index) => (
            <RoleSidebarItem
              key={role.id}
              guild={guild}
              role={role}
              lock={getLock(role)}
              isSelected={role.id === selectedId}
              actions={actions}
              sortable={sortable}
              index={index}
              onSelect={() => onSelect(role.id)}
            />
          ))}
        </div>
      </AdvancedScrollerThin>
    </div>
  );
};
