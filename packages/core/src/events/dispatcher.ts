import { createHandlerLists } from './handlerLists';

export type EventListener<Payload> = (payload: Payload) => void;

/** Return the payload, changed or not, or null to drop the event. */
export type EventInterceptor<Payload> = (payload: Payload) => Payload | null;

/** Lets events without a payload be dispatched with only a name. */
export type EventArgs<Payload> = [Payload] extends [void] ? [] : [payload: Payload];

export interface Dispatcher<Events extends object> {
  dispatch: <Name extends keyof Events>(name: Name, ...args: EventArgs<Events[Name]>) => void;

  /** Returns the unsubscribe function. */
  subscribe: <Name extends keyof Events>(name: Name, listener: EventListener<Events[Name]>) => () => void;

  /** Runs before the listeners. Returns a function that removes the interceptor. */
  intercept: <Name extends keyof Events>(name: Name, interceptor: EventInterceptor<Events[Name]>) => () => void;
}

export const createDispatcher = <Events extends object>(): Dispatcher<Events> => {
  const interceptors = createHandlerLists<{ [Name in keyof Events]: EventInterceptor<Events[Name]> }>();
  const listeners = createHandlerLists<{ [Name in keyof Events]: EventListener<Events[Name]> }>();

  /** Null when an interceptor dropped the event. */
  const applyInterceptors = <Name extends keyof Events>(name: Name, original: Events[Name]) => {
    let payload = original;

    for (const interceptor of interceptors.get(name)) {
      try {
        const result = interceptor(payload);

        if (result === null) {
          return null;
        }

        payload = result;
      } catch (error) {
        console.error(`An interceptor for ${String(name)} failed`, error);
      }
    }

    return { payload };
  };

  const notifyListeners = <Name extends keyof Events>(name: Name, payload: Events[Name]) => {
    for (const listener of listeners.get(name)) {
      try {
        listener(payload);
      } catch (error) {
        console.error(`A listener for ${String(name)} failed`, error);
      }
    }
  };

  return {
    dispatch: (name, ...[payload]) => {
      const result = applyInterceptors(name, payload as Events[typeof name]);

      if (result) {
        notifyListeners(name, result.payload);
      }
    },

    subscribe: listeners.add,
    intercept: interceptors.add,
  };
};
