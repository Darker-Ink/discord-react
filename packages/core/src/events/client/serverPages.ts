import type { Loadable } from '@core/lib';
import type {
  AppliedBoost,
  BoostSlot,
  CatalogWidget,
  GameServer,
  GuildEntitlement,
  LinkedGameOrganization,
  Powerup,
  ServerHub,
  ServerHubDraft,
  WidgetData,
} from '@core/types';

/** About what a server has next to its channels. */
export interface ServerPageClientEvents {
  SERVER_HUB_CHANGE: { guildId: string; hub: Loadable<ServerHub> };

  /** By the user. */
  SERVER_HUB_SAVED: { guildId: string; hub: ServerHub };

  SERVER_HUB_CATALOG_CHANGE: { guildId: string; catalog: Loadable<CatalogWidget[]> };

  /** By widget id. Widgets that aren't in it stay as they are. */
  SERVER_HUB_DATA_CHANGE: { guildId: string; data: Record<string, Loadable<WidgetData>> };

  /** Null when the user is done. */
  SERVER_HUB_DRAFT_CHANGE: { guildId: string; draft: ServerHubDraft | null };

  /** The boosts that a server has. */
  APPLIED_BOOSTS_CHANGE: { guildId: string; boosts: Loadable<AppliedBoost[]> };

  /** The user's own boosts. */
  BOOST_SLOTS_CHANGE: { slots: Loadable<BoostSlot[]> };

  /** What a server can get for boosts. */
  POWERUP_CATALOG_CHANGE: { guildId: string; powerups: Loadable<Powerup[]> };

  /** What it has for them. */
  GUILD_ENTITLEMENTS_CHANGE: { guildId: string; entitlements: Loadable<GuildEntitlement[]> };

  GAME_SERVERS_CHANGE: { guildId: string; servers: Loadable<GameServer[]> };
  GAME_ORGANIZATION_CHANGE: { guildId: string; organization: Loadable<LinkedGameOrganization> };
}
