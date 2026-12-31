export type EventListener<Payload> = (payload: Payload) => void;

/** Returns the payload to pass on, changed or not, or null to drop the event. */
export type EventInterceptor<Payload> = (payload: Payload) => Payload | null;

/** Events without a payload are dispatched with their name alone. */
export type EventArgs<Payload> = [Payload] extends [void] ? [] : [payload: Payload];

export interface Dispatcher<Events extends object> {
  dispatch: <Type extends keyof Events>(type: Type, ...args: EventArgs<Events[Type]>) => void;
  subscribe: <Type extends keyof Events>(type: Type, listener: EventListener<Events[Type]>) => () => void;
  intercept: <Type extends keyof Events>(type: Type, interceptor: EventInterceptor<Events[Type]>) => () => void;
}

// Lists are replaced, never mutated, so a running dispatch isn't affected by handlers that come or go during it.
const createHandlerLists = <Handlers extends object>() => {
  const lists: { [Type in keyof Handlers]?: { handler: Handlers[Type] }[] } = {};
  return {
    get: <Type extends keyof Handlers>(type: Type) => lists[type] ?? [],
    add: <Type extends keyof Handlers>(type: Type, handler: Handlers[Type]) => {
      const entry = { handler };
      lists[type] = [...(lists[type] ?? []), entry];
      return () => {
        lists[type] = lists[type]?.filter((other) => other !== entry);
      };
    },
  };
};

export const createDispatcher = <Events extends object>(): Dispatcher<Events> => {
  const interceptors = createHandlerLists<{ [Type in keyof Events]: EventInterceptor<Events[Type]> }>();
  const listeners = createHandlerLists<{ [Type in keyof Events]: EventListener<Events[Type]> }>();

  return {
    dispatch: (type, ...args) => {
      let payload = args[0] as Events[typeof type];
      for (const { handler } of interceptors.get(type)) {
        try {
          const result = handler(payload);
          if (result === null) return;
          payload = result;
        } catch (error) {
          console.error(`An interceptor for ${String(type)} failed`, error);
        }
      }
      for (const { handler } of listeners.get(type)) {
        try {
          handler(payload);
        } catch (error) {
          console.error(`A listener for ${String(type)} failed`, error);
        }
      }
    },
    subscribe: listeners.add,
    intercept: interceptors.add,
  };
};
