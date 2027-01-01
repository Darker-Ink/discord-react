import {
  countPermissions,
  DiscordPermissionFlags,
  filterPermissionSections,
  overwriteToValues,
  PermissionsList,
  PermissionsSearch,
  valuesToOverwrite,
  type DiscordPermissionName,
} from 'discord-mana';
import { OverwriteType, type APIOverwrite } from 'discord-api-types/v10';
import { useState } from 'react';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useOverwriteLock } from '@/features/channel-settings/pages/permissions/hooks/useOverwriteLock';
import { useOverwriteSections } from '@/features/channel-settings/pages/permissions/hooks/useOverwriteSections';
import { overwritesDraft } from '@/features/channel-settings/pages/permissions/lib/overwritesDraft';
import {
  deniesOwnPermission,
  removeOverwrite,
} from '@/features/channel-settings/pages/permissions/lib/permissionConfirms';
import { client } from '@/shared/lib/client';
import { useUser } from '@/shared/hooks/useEntities';
import styles from './AdvancedPermissions.module.css';

const getFlag = (id: string) => DiscordPermissionFlags[id as DiscordPermissionName];

/** What a role or member can do in the channel. */
export const OverwriteEditor = ({ overwrite }: { overwrite: APIOverwrite }) => {
  const { channel, guild } = useOpenChannel();
  const { id, type } = overwrite;
  const [query, setQuery] = useState('');
  const shown = filterPermissionSections(useOverwriteSections(overwrite), query);
  const getLock = useOverwriteLock();
  const user = useUser(type === OverwriteType.Member ? id : null);

  const name = guild.roles[id]?.name ?? user?.username ?? '';

  const change = (permissionId: string, value: unknown) => {
    const flag = getFlag(permissionId);

    const { allow, deny } = valuesToOverwrite(
      { [permissionId]: value as 'allow' | 'deny' | 'passthrough' },
      undefined,
      overwrite,
    );

    const next = { ...overwrite, allow: String(allow), deny: String(deny) };
    const others = (channel.permission_overwrites ?? []).filter((other) => other.id !== id);
    const own = client.permissions.getForChannel({ ...channel, permission_overwrites: [...others, next] });

    if ((own & flag) === flag) {
      overwritesDraft.change({ [id]: next });
    } else {
      void deniesOwnPermission.open({ name });
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.search}>
        <PermissionsSearch query={query} onChange={setQuery} resultCount={countPermissions(shown)} />
      </div>

      <PermissionsList
        type="overwrite"
        sections={shown}
        values={overwriteToValues(overwrite)}
        permissionRender={({ id: permissionId }) => getLock(getFlag(permissionId))}
        onChange={change}
        overwriteName={name}
        onRemove={id === guild.id ? undefined : () => void removeOverwrite.open({ channel, id, name })}
      />
    </div>
  );
};
