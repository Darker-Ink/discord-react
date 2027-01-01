import { intl, t } from '@discord/i18n';
import { Anchor, Button, GroupIcon, InlineNotice, SearchBar, Text } from 'discord-mana';
import { useState } from 'react';
import { moderationModals } from '@/features/moderation';
import { RoleTabPage } from '@/features/server-settings/pages/roles/components/RoleTabPage';
import {
  findMembers,
  matchesMember,
  useRoleMembers,
} from '@/features/server-settings/pages/roles/hooks/useRoleMembers';
import type { RoleTabProps } from '@/features/server-settings/pages/roles/lib/tabProps';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { RoleMemberRow } from './RoleMemberRow';
import styles from './MembersTab.module.css';

export const MembersTab = ({ guild, role, isLocked, header }: RoleTabProps) => {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const known = useRoleMembers(guild.id, role, search);
  const count = useClientStore('memberCounts', (state) => state.roles[guild.id]?.[role.id] ?? 0);

  const members = known.filter(({ hasRole }) => hasRole);
  const shown = members.filter((member) => matchesMember(member, search));

  // Discord gives managed roles to people by itself.
  const isFixed = isLocked || role.managed;

  const add = () => {
    void moderationModals.addRoleMembers.open({
      guildId: guild.id,
      role,
      members: known.filter(({ hasRole }) => !hasRole).map(({ user }) => user),
      onSearch: (text) => findMembers(guild.id, text),
    });
  };

  return (
    <RoleTabPage
      header={header}
      toolbar={
        <>
          <div className={styles.search}>
            <SearchBar
              query={query}
              onChange={setQuery}
              onClear={() => setQuery('')}
              placeholder={intl.string(t.SEARCH_MEMBERS)}
              aria-label={intl.string(t.SEARCH_MEMBERS)}
            />

            <Button size="sm" text={intl.string(t.ROLE_ADD_MEMBERS_BUTTON)} disabled={isFixed} onClick={add} />
          </div>

          {count > members.length && (
            <div className={styles.notice}>
              <InlineNotice type="info" role="status" message={intl.string(t.ROLE_EDIT_MEMBERS_MISSING)} />
            </div>
          )}
        </>
      }
    >
      <div className={styles.list}>
        {shown.map((member) => (
          <RoleMemberRow key={member.user.id} guildId={guild.id} role={role} member={member} isFixed={isFixed} />
        ))}

        {shown.length === 0 && (
          <div className={styles.empty}>
            <GroupIcon size="md" color="currentColor" />

            <Text variant="body-sm/semibold" color="text-muted">
              {intl.format(t.ROLE_EDIT_MEMBERS_NO_SEARCH_RESULTS, {
                addMembersHook: (text, key) =>
                  !isFixed && (
                    <Anchor key={key} onClick={add}>
                      {text}
                    </Anchor>
                  ),
              })}
            </Text>
          </div>
        )}
      </div>
    </RoleTabPage>
  );
};
