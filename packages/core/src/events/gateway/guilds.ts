import type { GuildBundle } from '@core/gateway/normalize';
import type { GuildProperties } from '@core/types';

export interface GuildEvents {
  GUILD_CREATE: GuildBundle;
  GUILD_UPDATE: GuildProperties;

  /** Without `unavailable`, the user isn't in the server anymore. */
  GUILD_DELETE: { id: string; unavailable?: boolean };
}
