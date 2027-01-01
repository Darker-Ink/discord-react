import { Permissions, type Channel } from '@discord/core';
import { OverwriteType } from 'discord-api-types/v10';
import { allowOverwrite, getAccessPermissions } from '@/features/channels/lib/permissions';
import { client } from '@/shared/lib/client';
import { getOverwrites, overwritesDraft } from './overwritesDraft';

/** What the overwrites of a channel give the user, without what they can do in the server. */
export const isGivenByChannel = (channel: Channel, permission: bigint) => {
  const { member, userId } = client.permissions.getViewer(channel.guild_id ?? '');
  const overwrites = channel.permission_overwrites ?? [];

  const groups = [
    overwrites.filter(({ id }) => id === channel.guild_id),
    overwrites.filter(({ id, type }) => type === OverwriteType.Role && member?.roles.includes(id)),
    overwrites.filter(({ id }) => id === userId),
  ];

  const given = groups.reduce((all, group) => {
    const denied = group.reduce((bits, { deny }) => bits | BigInt(deny), 0n);
    const allowed = group.reduce((bits, { allow }) => bits | BigInt(allow), 0n);

    return (all & ~denied) | allowed;
  }, 0n);

  return (given & permission) === permission;
};

/** Before a channel becomes private, so that the user still sees it. Admins do anyway. */
const keepOwnAccess = (channel: Channel, access: bigint) => {
  const { userId } = client.permissions.getViewer(channel.guild_id ?? '');
  const own = channel.permission_overwrites?.find(({ id }) => id === userId);

  if (own) {
    overwritesDraft.change({ [userId]: { ...own, allow: String(BigInt(own.allow) | access) } });
  } else {
    client.channels
      .setOverwrite(channel.id, allowOverwrite(userId, OverwriteType.Member, access))
      .catch(() => undefined);
  }
};

export const setPrivate = (channel: Channel, isPrivate: boolean) => {
  const { guild_id: guildId = '' } = channel;
  const access = getAccessPermissions(channel.type);
  const everyone = getOverwrites(channel)[guildId];
  const deny = BigInt(everyone.deny) & ~access;

  overwritesDraft.change({
    [guildId]: {
      ...everyone,
      allow: String(BigInt(everyone.allow) & ~access),
      deny: String(isPrivate ? deny | access : deny),
    },
  });

  if (isPrivate && !client.permissions.canInGuild(guildId, Permissions.Administrator)) {
    keepOwnAccess(channel, access);
  }
};
