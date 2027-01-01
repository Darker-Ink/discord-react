import { intl, t } from '@discord/i18n';
import {
  countPermissions,
  filterPermissionSections,
  PermissionsList,
  PermissionsSearch,
  permissionsToValues,
  DiscordPermissionFlags,
  type DiscordPermissionName,
} from 'discord-mana';
import { useState } from 'react';
import { usePermissionSections } from '@/features/server-settings/pages/roles/hooks/usePermissionSections';
import { changeRole } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import type { RoleTabProps } from '@/features/server-settings/pages/roles/lib/tabProps';
import { client } from '@/shared/lib/client';
import { PromptNotice } from './PromptNotice';
import { RoleTabPage } from './RoleTabPage';
import styles from './PermissionsTab.module.css';

const getFlag = (id: string) => DiscordPermissionFlags[id as DiscordPermissionName];

export const PermissionsTab = ({ guild, role, isLocked, header }: RoleTabProps) => {
  const [query, setQuery] = useState('');
  const sections = usePermissionSections(guild);
  const shown = filterPermissionSections(sections, query);
  const permissions = BigInt(role.permissions);

  /** What the user could do in the server if the role had these permissions. */
  const getOwn = (next: bigint) =>
    client.permissions.getGuildWithRole(guild.id, { ...role, permissions: String(next) });

  const own = client.permissions.getGuild(guild.id);

  const getReason = (id: string) => {
    const flag = getFlag(id);

    if ((own & flag) !== flag) {
      return intl.string(t.HELP_MISSING_PERMISSION);
    }

    return (getOwn(permissions & ~flag) & flag) !== flag && intl.string(t.HELP_SINGULAR_PERMISSION);
  };

  const losesSome = getOwn(0n) !== own;

  return (
    <RoleTabPage
      header={header}
      toolbar={
        <>
          <PromptNotice role={role} className={styles.notice} />
          <PermissionsSearch query={query} onChange={setQuery} resultCount={countPermissions(shown)} />
        </>
      }
    >
      <PermissionsList
        sections={shown}
        values={permissionsToValues(permissions, DiscordPermissionFlags)}
        locked={isLocked}
        permissionRender={({ id }) => getReason(id)}
        onChange={(id, value) => {
          const flag = getFlag(id);

          changeRole(role, { permissions: String(value === true ? permissions | flag : permissions & ~flag) });
        }}
        onClear={() => changeRole(role, { permissions: '0' })}
        clearDisabled={permissions === 0n || losesSome}
        clearTooltip={losesSome ? intl.string(t.HELP_CLEAR_PERMISSIONS) : null}
      />
    </RoleTabPage>
  );
};
