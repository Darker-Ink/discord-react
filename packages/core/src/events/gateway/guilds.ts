import type { APIRole, APIUser } from 'discord-api-types/v10';
import type { GuildBundle } from '@core/gateway/normalize';
import type { GameServer, GuildEntitlement, GuildJoinRequest, GuildProperties, JoinRequestStatus } from '@core/types';

/** A server that isn't allowed where the user is. */
export interface RestrictedGuild {
  id: string;
  name?: string;
  icon?: string | null;
}

export interface JoinRequestPayload {
  guild_id: string;
  request: GuildJoinRequest | null;
  status: JoinRequestStatus;
}

/** How many members a prune would kick, or has kicked so far. */
export interface PruneProgress {
  is_preview: boolean;
  is_finished: boolean;
  days: number;
  include_roles: string[];
  prune_count: number | string;
}

export interface GuildEvents {
  GUILD_CREATE: GuildBundle;

  /** Unlike with `GUILD_CREATE`, the properties aren't on their own here. */
  GUILD_UPDATE: GuildProperties & { roles?: APIRole[]; joined_at?: string | null; unavailable?: boolean };

  /**
   * Its channels and members are gone. With `unavailable` it's only down and comes back with a `GUILD_CREATE`, without
   * it the user isn't in the server anymore.
   */
  GUILD_DELETE: RestrictedGuild & { unavailable?: boolean; geo_restricted?: boolean };

  GUILD_BAN_ADD: { guild_id: string; user: APIUser };
  GUILD_BAN_REMOVE: { guild_id: string; user: APIUser };

  GUILD_PRUNE_UPDATE: { guild_id: string; prune: PruneProgress };

  /** Without a server it's one that the user pays for, with a plan of their own. */
  GAME_SERVER_CREATE: { guild_id?: string | null; game_server: GameServer };

  GAME_SERVER_UPDATE: { guild_id?: string | null; game_server: GameServer };
  GAME_SERVER_DELETE: { guild_id?: string | null; game_server_id: string };

  /** Someone turned on or off what the server gets for its boosts. */
  GUILD_POWERUP_ENTITLEMENTS_CREATE: { guild_id: string; entitlements: GuildEntitlement[] };

  GUILD_POWERUP_ENTITLEMENTS_DELETE: { guild_id: string; entitlements: GuildEntitlement[] };

  /** It has more or fewer boosts now. */
  GUILD_APPLIED_BOOSTS_UPDATE: { guild_id: string };

  /** About requests of the user, and of others where the user can answer them. */
  GUILD_JOIN_REQUEST_CREATE: JoinRequestPayload;

  GUILD_JOIN_REQUEST_UPDATE: JoinRequestPayload;
  GUILD_JOIN_REQUEST_DELETE: { id?: string; guild_id: string; user_id: string };
}
