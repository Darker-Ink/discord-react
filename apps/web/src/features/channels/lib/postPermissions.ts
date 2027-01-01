import { OverwriteType, PermissionFlagsBits, type APIRole } from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import { applyOverwrite, findOverwrite, getEveryonePermissions } from './permissions';

export type PostingRole = Pick<APIRole, 'id' | 'name' | 'color' | 'colors' | 'permissions'>;

const CREATE_POSTS = PermissionFlagsBits.SendMessages;

const getEveryone = (channel: ChannelSummary, everyone?: PostingRole) => {
  return everyone ? getEveryonePermissions(channel, everyone.id, everyone.permissions) : 0n;
};

export const canEveryonePost = (channel: ChannelSummary, everyone?: PostingRole) => {
  return (getEveryone(channel, everyone) & CREATE_POSTS) !== 0n;
};

/** The roles that were given the permission in the channel itself. */
export const getPostingRoleIds = (channel: ChannelSummary, roles: PostingRole[], everyone?: PostingRole) => {
  return roles
    .filter((role) => {
      const overwrite = findOverwrite(channel, role.id);
      const permissions = getEveryone(channel, everyone) | BigInt(role.permissions);

      return overwrite && (applyOverwrite(permissions, overwrite) & CREATE_POSTS) !== 0n;
    })
    .map(({ id }) => id);
};

interface PostPermissions {
  guildId: string;
  channel: ChannelSummary;
  roles: PostingRole[];

  /** Roles that can create a post. */
  roleIds: string[];

  isEveryoneAllowed: boolean;
}

/**
 * One role after the other, because the last one to be saved would win otherwise. Discord goes on with the next one
 * when one can't be saved, and doesn't tell.
 */
export const savePostPermissions = async ({ guildId, channel, roles, roleIds, isEveryoneAllowed }: PostPermissions) => {
  const setPosting = (roleId: string, canPost: boolean) => {
    const { allow = '0', deny = '0' } = findOverwrite(channel, roleId) ?? {};

    return client.channels.setOverwrite(channel.id, {
      id: roleId,
      type: OverwriteType.Role,
      allow: String(canPost ? BigInt(allow) | CREATE_POSTS : BigInt(allow) & ~CREATE_POSTS),
      deny: String(canPost ? BigInt(deny) & ~CREATE_POSTS : BigInt(deny) | CREATE_POSTS),
    });
  };

  const posting = roles.filter(({ id }) => roleIds.includes(id));
  const removed = roles.filter(({ id }) => !roleIds.includes(id) && findOverwrite(channel, id));

  const changes = [
    () => setPosting(guildId, isEveryoneAllowed),
    ...posting.map(
      ({ id }) =>
        () =>
          setPosting(id, true),
    ),
    ...removed.map(
      ({ id }) =>
        () =>
          client.channels.deleteOverwrite(channel.id, id),
    ),
  ];

  for (const change of changes) {
    await change().catch(() => undefined);
  }
};
