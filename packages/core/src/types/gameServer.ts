import type { GameServerStatus } from '@core/constants';

/** A server of a game that the members of a Discord server can play on. */
export interface GameServer {
  id: string;
  name: string;
  status: GameServerStatus;

  /** The id of the game's application. */
  game_id: string;

  /** Like the version of Minecraft. */
  game_config?: { type?: string | null; version?: string | null } | null;

  plan_name?: string | null;
  region_id?: string | null;
  region_name?: string | null;
  players_count?: number | null;
  max_players_count?: number | null;

  /** Missing until it has one. */
  ip?: string | null;

  port?: string | null;

  /** The company that runs it. */
  provider_type?: string | null;

  /** Where administrators manage it. */
  provider_url?: string | null;
}
