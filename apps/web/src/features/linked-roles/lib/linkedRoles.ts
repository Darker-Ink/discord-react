import { getSortedRoles, type Guild, type Role } from '@discord/core';

/** People get these by connecting an account, and give them back themselves. */
export const isLinkedRole = ({ tags }: Pick<Role, 'tags'>) => tags?.guild_connections === null;

/** From the highest to the lowest. */
export const getLinkedRoles = (guild: Guild) => getSortedRoles(guild).filter(isLinkedRole);
