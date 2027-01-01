import { GuildMFALevel } from 'discord-api-types/v10';
import type { StoreApi } from 'zustand/vanilla';
import { ELEVATED_PERMISSIONS, Permissions } from '@core/constants';
import { isThread } from '@core/lib';
import type { ChannelsState } from '@core/stores/channels';
import type { CurrentUserState } from '@core/stores/currentUser';
import type { GuildsState } from '@core/stores/guilds';
import type { MembersState } from '@core/stores/members';
import type { ViewedRolesState } from '@core/stores/viewedRoles';
import type { Channel, Member, Role } from '@core/types';
import { getChannelPermissions } from './channelPermissions';
import { ALL_PERMISSIONS, getGuildPermissions, isOwner, type PermissionOptions } from './guildPermissions';
import { getHighestRole, isAboveRole } from './roleHierarchy';
import { getThreadPermissions } from './threadPermissions';

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  guilds: StoreApi<GuildsState>;
  members: StoreApi<MembersState>;
  channels: StoreApi<ChannelsState>;
  viewedRoles: StoreApi<ViewedRolesState>;
}

/** The one the permissions are for: the user, or the user as someone with other roles. */
export interface PermissionViewer extends PermissionOptions {
  userId: string;
  member: Member | undefined;
}

export type PermissionReader = ReturnType<typeof createPermissionReader>;

const includes = (permissions: bigint, permission: bigint) => (permissions & permission) === permission;

/** Answers what the user can do, from what's in the stores when it's asked. */
export const createPermissionReader = ({ currentUser, guilds, members, channels, viewedRoles }: UsedStores) => {
  /** The same object while nothing changes, because permissions are cached by member. */
  const viewers = new Map<string, { member: Member | undefined; roleIds: string[]; viewer: Member }>();

  const getMemberWithRoles = (guildId: string, userId: string, member: Member | undefined, roleIds: string[]) => {
    const known = viewers.get(guildId);

    if (known?.member === member && known?.roleIds === roleIds) {
      return known.viewer;
    }

    const viewer = { user_id: userId, joined_at: null, ...member, roles: roleIds };

    viewers.set(guildId, { member, roleIds, viewer });

    return viewer;
  };

  const getViewer = (guildId: string): PermissionViewer => {
    const { user } = currentUser.getState();
    const userId = user?.id ?? '';
    const member = members.getState().members[guildId]?.[userId];
    const roleIds = viewedRoles.getState().roleIds[guildId];
    const lacksMfa = user?.mfa_enabled === false;

    return roleIds
      ? { userId, lacksMfa, isViewingAsRoles: true, member: getMemberWithRoles(guildId, userId, member, roleIds) }
      : { userId, lacksMfa, member };
  };

  const getGuild = (guildId: string) => {
    const guild = guilds.getState().guilds[guildId];
    const { member, userId, ...options } = getViewer(guildId);

    return guild ? getGuildPermissions(guild, member, userId, options) : 0n;
  };

  const getGuildWithRole = (guildId: string, role: Role) => {
    const guild = guilds.getState().guilds[guildId];
    const { member, userId, ...options } = getViewer(guildId);

    return guild
      ? getGuildPermissions({ ...guild, roles: { ...guild.roles, [role.id]: role } }, member, userId, options)
      : 0n;
  };

  const getForChannel = (channel: Channel): bigint => {
    const { guild_id: guildId, parent_id: parentId } = channel;

    if (!guildId) {
      return ALL_PERMISSIONS;
    }

    if (isThread(channel)) {
      const parent = channels.getState().channels[parentId ?? ''];

      return parent ? getThreadPermissions(channel, getForChannel(parent), getViewer(guildId).member) : 0n;
    }

    const guild = guilds.getState().guilds[guildId];
    const { member, userId, ...options } = getViewer(guildId);

    return guild ? getChannelPermissions(guild, channel, member, userId, options) : 0n;
  };

  const getChannel = (channelId: string) => {
    const channel = channels.getState().channels[channelId];

    return channel ? getForChannel(channel) : 0n;
  };

  const isAbove = (guildId: string, role: Role | undefined) => {
    const guild = guilds.getState().guilds[guildId];
    const { member, userId, isViewingAsRoles } = getViewer(guildId);

    // As someone else, the owner is only as high as the roles.
    return Boolean(guild) && isAboveRole(guild, isViewingAsRoles ? '' : userId, member, role);
  };

  return {
    getViewer,

    /** All permissions in a server as bits, before the channels change them. */
    getGuild,

    /** What `getGuild` would give if one of the roles was like this. */
    getGuildWithRole,

    /** All permissions in a channel or thread as bits. Everything is allowed in direct messages. */
    getChannel,

    /** For a channel that isn't in the store, or with changes that aren't saved. */
    getForChannel,

    /** Combine permissions with `|` to ask for all of them. */
    canInGuild: (guildId: string, permission: bigint) => includes(getGuild(guildId), permission),

    canInChannel: (channelId: string, permission: bigint) => includes(getChannel(channelId), permission),

    /** What someone else may do. Their member has to be loaded, or it's what everyone may do. */
    canOtherInChannel: (userId: string, channel: Channel, permission: bigint) => {
      const { guild_id: guildId = '', parent_id: parentId } = channel;
      const place = isThread(channel) ? channels.getState().channels[parentId ?? ''] : channel;
      const guild = guilds.getState().guilds[guildId];

      return (
        !guild ||
        (place !== undefined &&
          includes(
            getChannelPermissions(guild, place, members.getState().members[guildId]?.[userId], userId),
            permission,
          ))
      );
    },

    canView: (channel: Channel) => includes(getForChannel(channel), Permissions.ViewChannel),

    /** Whether someone's highest role is under the user's. Their roles count as none while the member isn't loaded. */
    canManageUser: (guildId: string, permission: bigint, userId: string) => {
      const guild = guilds.getState().guilds[guildId];

      if (!guild || isOwner(guild, userId, {}) || !includes(getGuild(guildId), permission)) {
        return false;
      }

      return isAbove(guildId, getHighestRole(guild, members.getState().members[guildId]?.[userId]));
    },

    /** Whether the user can change a role, or give it to someone. */
    canManageRole: (guildId: string, role: Role) => {
      return includes(getGuild(guildId), Permissions.ManageRoles) && isAbove(guildId, role);
    },

    /** Whether two-factor authentication gives the user more permissions here. */
    needsMfa: (guildId: string) => {
      const guild = guilds.getState().guilds[guildId];
      const { member, userId, lacksMfa, isViewingAsRoles } = getViewer(guildId);

      if (!guild || !lacksMfa || guild.mfa_level !== GuildMFALevel.Elevated) {
        return false;
      }

      return Boolean(getGuildPermissions(guild, member, userId, { isViewingAsRoles }) & ELEVATED_PERMISSIONS);
    },
  };
};
