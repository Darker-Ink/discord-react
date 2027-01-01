import type { Loadable } from '@core/lib';
import type {
  CatalogWidget,
  GameServer,
  LinkedGameOrganization,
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

  GAME_SERVERS_CHANGE: { guildId: string; servers: Loadable<GameServer[]> };
  GAME_ORGANIZATION_CHANGE: { guildId: string; organization: Loadable<LinkedGameOrganization> };
}
