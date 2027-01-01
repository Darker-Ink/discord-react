import { compareSnowflakes, getSortedRoles, Permissions, type Guild } from '@discord/core';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import {
  getAllChannelsId,
  isForAll,
  type Override,
  type Overrides,
} from '@/features/server-settings/pages/integrations/lib/overrides';
import { useAccess } from '@/shared/hooks/useAccess';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

export interface ShownOverride extends Override {
  /** The user is allowed to change it. */
  canChange: boolean;
}

/** What the user knows of, each kind in its own order. Everyone and all channels are first. */
export const useSortedOverrides = (guild: Guild, overrides: Overrides): ShownOverride[] => {
  const users = useClientStore('users', (state) => state.users);
  const members = useClientStore('members', (state) => state.members[guild.id]);
  const channels = useClientStore('channels', (state) => state.channels);
  const roleIds = getSortedRoles(guild).map(({ id }) => id);

  useAccess(guild.id);

  const isKnown = ({ id, type }: Override) => {
    switch (type) {
      case ApplicationCommandPermissionType.Role:
        return guild.roles[id] !== undefined;

      case ApplicationCommandPermissionType.User:
        return users[id] !== undefined;

      case ApplicationCommandPermissionType.Channel:
        return (
          id === getAllChannelsId(guild.id) || (channels[id] !== undefined && client.permissions.canView(channels[id]))
        );
    }
  };

  const canChange = ({ id, type }: Override) => {
    switch (type) {
      case ApplicationCommandPermissionType.Role:
        return id === guild.id || client.permissions.canManageRole(guild.id, guild.roles[id]!);

      case ApplicationCommandPermissionType.User:
        return (
          guild.owner_id === client.permissions.getViewer(guild.id).userId ||
          client.permissions.canManageUser(guild.id, Permissions.UseApplicationCommands, id)
        );

      case ApplicationCommandPermissionType.Channel:
        return true;
    }
  };

  const compare = (a: ShownOverride, b: ShownOverride) => {
    if (a.type !== b.type) {
      return a.type - b.type;
    }

    if (isForAll(a, guild.id) || isForAll(b, guild.id)) {
      return Number(isForAll(b, guild.id)) - Number(isForAll(a, guild.id));
    }

    switch (a.type) {
      case ApplicationCommandPermissionType.Role:
        return roleIds.indexOf(a.id) - roleIds.indexOf(b.id);

      case ApplicationCommandPermissionType.User:
        return (
          Number(a.canChange) - Number(b.canChange) ||
          getDisplayName(users[a.id], members?.[a.id]).localeCompare(getDisplayName(users[b.id], members?.[b.id]))
        );

      case ApplicationCommandPermissionType.Channel:
        return compareSnowflakes(a.id, b.id);
    }
  };

  return Object.values(overrides)
    .filter(isKnown)
    .map((override) => ({ ...override, canChange: canChange(override) }))
    .sort(compare);
};
