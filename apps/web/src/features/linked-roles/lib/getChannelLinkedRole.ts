import { getSortedRoles, Permissions, type Channel, type Guild, type Member } from '@discord/core';
import { ChannelType } from 'discord-api-types/v10';
import { isLinkedRole } from './linkedRoles';

/** Where people can need one to write, apart from threads, which go by the channel they're in. */
const TYPES: ReadonlySet<ChannelType> = new Set([
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
]);

const ACCESS = Permissions.ViewChannel | Permissions.SendMessages;

/** Whether a linked role lets people into a channel. */
export const opensChannel = ({ type, permission_overwrites: overwrites }: Channel, roleId: string) => {
  const overwrite = overwrites?.find(({ id }) => id === roleId);

  return TYPES.has(type) && overwrite !== undefined && (BigInt(overwrite.deny) & ACCESS) === 0n;
};

/** The highest linked role of someone that lets them into this channel. */
export const getChannelLinkedRole = (guild: Guild, channel: Channel, member: Member) => {
  return getSortedRoles(guild).find(
    (role) => isLinkedRole(role) && member.roles.includes(role.id) && opensChannel(channel, role.id),
  );
};
