import type { Loadable } from '@core/lib';
import type { APIError } from '@core/rest';
import type {
  AccountStanding,
  AgeCheckOptions,
  AuthSession,
  ConnectedAccount,
  Consents,
  DataRequest,
  EmailSettings,
  SecurityKey,
} from '@core/types';

export interface AccountClientEvents {
  /** All of the user's accounts on other services. */
  CONNECTIONS_LOADED: { connections: ConnectedAccount[] };

  /** The last time the user asked for a copy of their data. Null when they never did. */
  DATA_REQUEST_CHANGE: { request: Loadable<DataRequest | null> };

  /** Everything the user lets Discord do with their data. */
  CONSENTS_CHANGE: { consents: Consents };

  EMAIL_SETTINGS_CHANGE: { settings: EmailSettings };

  AUTH_SESSIONS_CHANGE: { sessions: Loadable<AuthSession[]> };
  AUTH_SESSIONS_LOGGED_OUT: { sessionIds: string[] };
  SECURITY_KEYS_CHANGE: { keys: Loadable<SecurityKey[]> };
  ACCOUNT_STANDING_CHANGE: { standing: Loadable<AccountStanding> };

  /** The user asked Discord to look at a decision again. */
  REVIEW_REQUESTED: { classificationId: string };

  AGE_CHECK_OPTIONS_CHANGE: { options: Loadable<AgeCheckOptions> };

  /** The ways to do it can be others the next time. */
  AGE_CHECK_STARTED: void;

  /** Something was refused because the account can't do everything for now. */
  ACCOUNT_LIMITED: { error: APIError };

  /** The same for a server. Discord doesn't always say which one. */
  GUILD_LIMITED: { guildId: string | null; error: APIError };
}
