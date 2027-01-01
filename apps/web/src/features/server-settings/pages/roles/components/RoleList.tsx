import { moveItem, type Guild, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, EveryoneRoleRow, GroupIcon, Heading, SearchBar, Text } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useRoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleLock } from '@/features/server-settings/pages/roles/hooks/useRoleLock';
import type { RoleView } from '@/features/server-settings/pages/roles/lib/roleView';
import { roleOrderDraft } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { useSortable } from '@/shared/components/Sortable';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { RoleListItem } from './RoleListItem';
import styles from './RoleList.module.css';

const PERMISSIONS_ARTICLE = '206029707';

interface RoleListProps {
  guild: Guild;

  /** In their order, without @everyone. */
  roles: Role[];

  onOpen: (view: RoleView) => void;

  isCreating: boolean;
  onCreate: () => void;
}

export const RoleList = ({ guild, roles, onOpen, isCreating, onCreate }: RoleListProps) => {
  const [query, setQuery] = useState('');
  const memberCounts = useClientStore('memberCounts', (state) => state.roles[guild.id]);
  const getLock = useRoleLock(guild);
  const actions = useRoleActions(guild, (roleId) => onOpen({ roleId, tab: 'display', isNameFocused: true }));

  const sortable = useSortable({
    count: roles.length,
    onMove: (from, to) => roleOrderDraft.change({ order: moveItem(roles, from, to).map(({ id }) => id) }),
  });

  useEffect(() => void client.members.countRoles(guild.id), [guild.id]);

  const search = query.trim().toLowerCase();
  const shown = roles.filter(({ name }) => name.toLowerCase().includes(search));

  return (
    <>
      <Heading variant="heading-lg/semibold">{intl.string(t.ROLES)}</Heading>

      <Text variant="body-sm/normal" color="text-default" className={styles.description}>
        {intl.string(t.ROLE_OVERVIEW_DESCRIPTION)}
      </Text>

      <EveryoneRoleRow role={guild.roles[guild.id]!} onClick={() => onOpen({ roleId: guild.id, tab: 'permissions' })} />

      <div className={styles.search}>
        <SearchBar
          query={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          placeholder={intl.string(t.SEARCH_ROLES)}
          aria-label={intl.string(t.SEARCH_ROLES)}
        />

        <Button size="sm" text={intl.string(t.ROLE_CREATE_CTA)} loading={isCreating} onClick={onCreate} />
      </div>

      <Text variant="body-sm/normal" color="text-default" className={styles.help}>
        {intl.format(t.ROLE_LIST_BODY_WITH_HELP, { articleURL: helpArticle(PERMISSIONS_ARTICLE) })}
      </Text>

      <div className={styles.header}>
        <Text variant="body-sm/normal" className={styles.name}>
          {intl.format(t.ROLE_LIST_HEADER, { numRoles: String(shown.length) })}
        </Text>

        <Text variant="body-sm/normal" className={styles.members}>
          {intl.string(t.MEMBERS)}
        </Text>

        <div className={styles.buttons} />
      </div>

      <div>
        {shown.map((role, index) => (
          <RoleListItem
            key={role.id}
            guild={guild}
            role={role}
            lock={getLock(role)}
            memberCount={memberCounts?.[role.id] ?? 0}
            actions={actions}
            sortable={sortable}
            index={index}
            isFiltered={shown.length !== roles.length}
            onOpen={() => onOpen({ roleId: role.id, tab: 'display' })}
            onOpenMembers={() => onOpen({ roleId: role.id, tab: 'members' })}
          />
        ))}

        {shown.length === 0 && (
          <div className={styles.empty}>
            <GroupIcon size="md" color="currentColor" />

            <Text variant="body-md/semibold" color="text-muted">
              {intl.string(t.ROLE_LIST_EMPTY)}
            </Text>
          </div>
        )}
      </div>
    </>
  );
};
