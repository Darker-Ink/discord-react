import type { Guild, Member } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FieldSet, SearchBar, Text } from 'discord-mana';
import { useDeferredValue, useState } from 'react';
import { PageBody } from '@/features/mod-view/components/PageBody';
import { SubpageHeader } from '@/features/mod-view/components/ModPageHeader';
import { useGrantedPermissions, type GrantedPermission } from '@/features/mod-view/hooks/useGrantedPermissions';
import { useMember } from '@/shared/hooks/useEntities';
import { PermissionCard } from './PermissionCard';
import styles from './PermissionsPage.module.css';

const getMark = ({ isElevated, isForModerators }: GrantedPermission) => {
  if (isElevated) {
    return intl.string(t.GUILD_MEMBER_MOD_VIEW_ELEVATED_PERMISSION);
  }

  return isForModerators ? intl.string(t.GUILD_MEMBER_MOD_VIEW_MOD_PERMISSION) : '';
};

const isMatch = (permission: GrantedPermission, query: string) => {
  const { title, description, category } = permission;
  const texts = [title, typeof description === 'string' ? description : '', category, getMark(permission)];

  return texts.some((text) => text.toLowerCase().includes(query.toLowerCase()));
};

const PermissionList = ({ guild, member }: { guild: Guild; member: Member }) => {
  const permissions = useGrantedPermissions(guild, member);
  const [query, setQuery] = useState('');
  const searched = useDeferredValue(query);

  return (
    <div className={styles.permissions}>
      <SearchBar
        size="sm"
        query={query}
        placeholder={intl.string(t.GUILD_MEMBER_MOD_VIEW_PERMISSIONS_SEARCH_PLACEHOLDER)}
        onChange={setQuery}
        onClear={() => setQuery('')}
        autoComplete="off"
      />

      {permissions.length === 0 && <Text variant="body-sm/normal">{intl.string(t.ROLE_PERMISSIONS_EMPTY_TEXT)}</Text>}

      {permissions
        .filter((permission) => isMatch(permission, searched))
        .map((permission) => (
          <PermissionCard key={permission.id} guild={guild} permission={permission} />
        ))}
    </div>
  );
};

interface PermissionsPageProps {
  guild: Guild;
  userId: string;
  onBack: () => void;
}

/** Everything someone can do in the server. */
export const PermissionsPage = ({ guild, userId, onBack }: PermissionsPageProps) => {
  const member = useMember(guild.id, userId);

  return (
    <>
      <SubpageHeader onBack={onBack} />

      <PageBody isSpacious>
        <FieldSet label={intl.string(t.GUILD_MEMBER_MOD_VIEW_MOD_PERMSSISONS_PANEL_TITLE)}>
          {member ? (
            <PermissionList guild={guild} member={member} />
          ) : (
            <Text variant="body-sm/normal" color="text-muted">
              {intl.string(t.GUILD_AUTOMOD_ERROR_MESSAGE_NOT_MEMBER)}
            </Text>
          )}
        </FieldSet>
      </PageBody>
    </>
  );
};
