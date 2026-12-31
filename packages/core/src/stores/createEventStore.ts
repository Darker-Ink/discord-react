import { createStore, type StoreApi } from 'zustand/vanilla';
import type { AppDispatcher, AppEvents } from '../events';

/** What each event changes. Returning the state as it was changes nothing. */
export type EventHandlers<State> = {
  [Type in keyof AppEvents]?: (state: State, payload: AppEvents[Type]) => State | Partial<State>;
};

export interface EventStoreOptions<State> {
  initialState: State;
  handlers: EventHandlers<State>;
}

/** Creates the store for one client. `savedState` is what was remembered from last time, if anything. */
export type BindEventStore<State> = (dispatcher: AppDispatcher, savedState?: Partial<State>) => StoreApi<State>;

/**
 * Describes a store whose state only changes in response to events. The result is bound to a dispatcher when a client
 * is created, before anything else subscribes, so listeners always see stores that are up to date.
 */
export const createEventStore =
  <State extends object>({ initialState, handlers }: EventStoreOptions<State>): BindEventStore<State> =>
  (dispatcher, savedState) => {
    const store = createStore<State>(() => ({ ...initialState, ...savedState }));
    const connect = <Type extends keyof AppEvents>(type: Type) => {
      const handler = handlers[type];
      if (handler) dispatcher.subscribe(type, (payload) => store.setState((state) => handler(state, payload)));
    };
    (Object.keys(handlers) as (keyof AppEvents)[]).forEach((type) => connect(type));
    return store;
  };
