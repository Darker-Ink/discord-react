import type { Loadable } from '@core/lib';
import type { APIError } from '@core/rest';
import type { AgeCheckOptions, ConnectedAccount, Consents, DataRequest, EmailSettings } from '@core/types';

export interface AccountClientEvents {
  /** All of the user's accounts on other services. */
  CONNECTIONS_LOADED: { connections: ConnectedAccount[] };

  /** The last time the user asked for a copy of their data. Null when they never did. */
  DATA_REQUEST_CHANGE: { request: Loadable<DataRequest | null> };

  /** Everything the user lets Discord do with their data. */
  CONSENTS_CHANGE: { consents: Consents };

  EMAIL_SETTINGS_CHANGE: { settings: EmailSettings };

  AGE_CHECK_OPTIONS_CHANGE: { options: Loadable<AgeCheckOptions> };

  /** The ways to do it can be others the next time. */
  AGE_CHECK_STARTED: void;

  /** Something was refused because the account can't do everything for now. */
  ACCOUNT_LIMITED: { error: APIError };

  /** The same for a server. Discord doesn't always say which one. */
  GUILD_LIMITED: { guildId: string | null; error: APIError };
}
