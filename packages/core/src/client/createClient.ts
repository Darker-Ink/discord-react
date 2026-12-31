import { createDispatcher, type AppEvents } from '../events';
import { createInstanceStore } from '../instances';

/** The one object the app and plugins hold: events in and out, and the stores that follow them. */
export const createClient = () => {
  const dispatcher = createDispatcher<AppEvents>();
  return {
    ...dispatcher,
    stores: {
      instances: createInstanceStore(dispatcher),
    },
  };
};

export type Client = ReturnType<typeof createClient>;
