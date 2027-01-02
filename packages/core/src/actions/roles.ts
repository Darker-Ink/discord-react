import type {
  APIApplication,
  APIUser,
  RESTPatchAPIGuildRoleJSONBody,
  RESTPostAPIGuildRoleJSONBody,
} from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { AppRoleRule } from '@core/stores';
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

/** An app that an account is needed of. */
export type RequiredApp = Pick<APIApplication, 'id' | 'name' | 'role_connections_verification_url'> & {
  bot?: APIUser;
};

export interface LinkedRoleConfiguration {
  role_id: string;
  rules: RoleRequirements;

  /** By id. */
  applications?: Record<string, RequiredApp>;
}

/** A requirement, and whether the user meets it. */
export interface CheckedRequirement extends RoleRequirement {
  result: boolean;

  /** What the app calls it. */
  description?: string | null;

  application?: RequiredApp | null;

  /** For games: the connection that the account of the game goes with, and what the game has to be allowed for it. */
  identity_connected_account_type?: string | null;

  identity_auth_required_scopes?: string[] | null;
}

/** What an app says about the user. The values belong to the fields in `application_metadata`. */
export interface AppRoleConnection {
  platform_name?: string | null;
  platform_username?: string | null;
  metadata: Record<string, string>;
  application_metadata?: Record<string, AppRoleRule> | null;
  application: RequiredApp;
}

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

  /** Of all linked roles of a server. */
  getLinkedRoles: (guildId: string) => rest.get<LinkedRoleConfiguration[]>(Routes.roles.allConnections(guildId)),

  /** What the user's apps tell servers. */
  getAppConnections: () => rest.get<AppRoleConnection[]>(Routes.me.roleConnections),

  /** An empty list takes them away. Roles with requirements can't be deleted. */
  setRequirements: (guildId: string, roleId: string, requirements: RoleRequirements) => {
    return rest.put<RoleRequirements>(Routes.roles.connections(guildId, roleId), { body: requirements });
  },

  /** Which requirements the user meets. */
  checkRequirements: (guildId: string, roleId: string) => {
    return rest.get<CheckedRequirement[][]>(Routes.roles.checkConnections(guildId, roleId));
  },

  /** Gets the role by meeting its requirements. */
  claim: (guildId: string, roleId: string) => rest.post(Routes.roles.getFromConnections(guildId, roleId)),

  /** Gives it back. */
  unclaim: (guildId: string, roleId: string) => rest.post(Routes.roles.removeFromConnections(guildId, roleId)),
});
