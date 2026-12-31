import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';
import { createDispatcher, type AppEvents } from '@core/events';
import { createCurrentUserStore } from '@core/stores';

export interface ClientOptions {
  /** Addresses to use in place of Discord's, to run against a test server. */
  endpoints?: Partial<Endpoints>;
}

/** The one object the app and plugins hold: events in and out, and the stores that follow them. */
export const createClient = ({ endpoints }: ClientOptions = {}) => {
  const dispatcher = createDispatcher<AppEvents>();

  const stores = {
    currentUser: createCurrentUserStore(dispatcher),
  };

  return {
    ...dispatcher,
    endpoints: { ...DISCORD_ENDPOINTS, ...endpoints },
    stores,
  };
};

export type Client = ReturnType<typeof createClient>;
