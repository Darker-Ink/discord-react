/** Lists are replaced, not mutated, so handlers can be added and removed during a dispatch. */
export const createHandlerLists = <Handlers extends object>() => {
  // Wrapped so a handler added twice can be removed once.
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
