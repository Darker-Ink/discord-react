import type { AppDispatcher, AppEvents } from '@core/events';
import { createStore, type StoreApi } from 'zustand/vanilla';

type EventName = keyof AppEvents;

/** What each event changes. Returning the state as it was changes nothing. */
export type EventHandlers<State> = {
  [Name in EventName]?: (state: State, payload: AppEvents[Name]) => State | Partial<State>;
};

export interface EventStoreOptions<State> {
  initialState: State;
  handlers: EventHandlers<State>;
}

export type CreateStore<State> = (dispatcher: AppDispatcher) => StoreApi<State>;

/**
 * Describes a store whose state only changes in response to events. The result creates the store for one client, before
 * anything else subscribes to it, so listeners always see stores that are up to date.
 */
export const createEventStore = <State extends object>({
  initialState,
  handlers,
}: EventStoreOptions<State>): CreateStore<State> => {
  return (dispatcher) => {
    const store = createStore<State>(() => initialState);

    const connect = <Name extends EventName>(name: Name) => {
      const handler = handlers[name];

      if (!handler) {
        return;
      }

      dispatcher.subscribe(name, (payload) => {
        store.setState((state) => handler(state, payload));
      });
    };

    for (const name of Object.keys(handlers) as EventName[]) {
      connect(name);
    }

    return store;
  };
};
