import { getSortedRoles, isCategory, type Channel, type ChannelGroup, type Guild, type Role } from '@discord/core';
import { ChannelType } from 'discord-api-types/v10';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';

/** Roles with an @ in their name don't get another one. */
export const getRoleLabel = ({ name }: Role) => (name.includes('@') ? name : `@${name}`);

/** The ones in no category, then the categories with what's in them. Nobody writes in stages. */
export const listExemptableChannels = (groups: ChannelGroup[]): Channel[] => {
  const rows = groups.flatMap(({ category, channels }) => [...(category ? [category] : []), ...channels]);

  return rows.filter(({ type }) => type !== ChannelType.GuildStageVoice);
};

/** Everyone isn't an option. */
export const listExemptableRoles = (guild: Guild): Role[] => getSortedRoles(guild).filter(({ id }) => id !== guild.id);

export const findChannels = (channels: Channel[], query: string) => {
  return channels.filter(({ name }) => isFuzzyMatch(query, name ?? ''));
};

export const findRoles = (roles: Role[], query: string) => {
  return roles.filter((role) => isFuzzyMatch(query, getRoleLabel(role)));
};

export const isInCategory = (channel: Channel) => !isCategory(channel) && Boolean(channel.parent_id);
