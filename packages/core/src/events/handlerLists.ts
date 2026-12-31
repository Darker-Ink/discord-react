/**
 * Keeps a list of handlers per event. Lists are replaced, never mutated, so a running dispatch isn't affected by
 * handlers that come or go during it.
 */
export const createHandlerLists = <Handlers extends object>() => {
  // Wrapped, so that a handler added twice can be removed once.
  type Entries = { [Name in keyof Handlers]?: { handler: Handlers[Name] }[] };

  const entries: Entries = {};

  return {
    get: <Name extends keyof Handlers>(name: Name): Handlers[Name][] => {
      return (entries[name] ?? []).map(({ handler }) => handler);
    },

    add: <Name extends keyof Handlers>(name: Name, handler: Handlers[Name]) => {
      const entry = { handler };

      entries[name] = [...(entries[name] ?? []), entry];

      return () => {
        entries[name] = entries[name]?.filter((other) => other !== entry);
      };
    },
  };
};
