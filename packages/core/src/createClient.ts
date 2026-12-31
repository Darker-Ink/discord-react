import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';
import { createDispatcher, type AppEvents } from '@core/events';
import { createCurrentUserStore } from '@core/stores';

export interface ClientOptions {
  /** Overrides for a test server. */
  endpoints?: Partial<Endpoints>;
}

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
