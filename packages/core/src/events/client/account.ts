import type { APIError } from '@core/rest';
import type { ConnectedAccount } from '@core/types';

export interface AccountClientEvents {
  /** All of the user's accounts on other services. */
  CONNECTIONS_LOADED: { connections: ConnectedAccount[] };

  /** Something was refused because the account can't do everything for now. */
  ACCOUNT_LIMITED: { error: APIError };

  /** The same for a server. Discord doesn't always say which one. */
  GUILD_LIMITED: { guildId: string | null; error: APIError };
}
