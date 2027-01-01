import type { ConnectedAccount } from '@core/types';

export interface AccountClientEvents {
  /** All of the user's accounts on other services. */
  CONNECTIONS_LOADED: { connections: ConnectedAccount[] };
}
