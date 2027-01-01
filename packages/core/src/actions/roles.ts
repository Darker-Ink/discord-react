import type { RESTPatchAPIGuildRoleJSONBody, RESTPostAPIGuildRoleJSONBody } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { Role } from '@core/types';
import type { ActionContext } from './context';

/** Something a linked account needs, like a minimum number of followers. */
export interface RoleRequirement {
  connection_type: string;

  /** Without these, any account will do. */
  connection_metadata_field?: string | null;

  operator?: number | null;
  value?: string | null;

  application_id?: string | null;
}

/** All of one of the lists have to be met. */
export type RoleRequirements = RoleRequirement[][];

/** Changes arrive with `GUILD_ROLE_…` events. Who has a role is in `members`. */
export const createRoleActions = ({ rest }: ActionContext) => ({
  create: (guildId: string, role: RESTPostAPIGuildRoleJSONBody) => {
    return rest.post<Role>(Routes.roles.all(guildId), { body: role });
  },

  update: (guildId: string, roleId: string, changes: RESTPatchAPIGuildRoleJSONBody) => {
    return rest.patch<Role>(Routes.roles.root(guildId, roleId), { body: changes });
  },

  /** Position 0 is @everyone. Roles that stay where they are can be left out. */
  move: (guildId: string, positions: { id: string; position: number }[]) => {
    return rest.patch<Role[]>(Routes.roles.all(guildId), { body: positions });
  },

  delete: (guildId: string, roleId: string) => rest.delete(Routes.roles.root(guildId, roleId)),

  getRequirements: (guildId: string, roleId: string) => {
    return rest.get<RoleRequirements>(Routes.roles.connections(guildId, roleId));
  },

  /** An empty list takes them away. Roles with requirements can't be deleted. */
  setRequirements: (guildId: string, roleId: string, requirements: RoleRequirements) => {
    return rest.put<RoleRequirements>(Routes.roles.connections(guildId, roleId), { body: requirements });
  },

  /** Which requirements the user meets. */
  checkRequirements: (guildId: string, roleId: string) => {
    return rest.get<(RoleRequirement & { result: boolean })[][]>(Routes.roles.checkConnections(guildId, roleId));
  },

  /** Gets the role by meeting its requirements. */
  claim: (guildId: string, roleId: string) => rest.post(Routes.roles.getFromConnections(guildId, roleId)),

  /** Gives it back. */
  unclaim: (guildId: string, roleId: string) => rest.post(Routes.roles.removeFromConnections(guildId, roleId)),
});
