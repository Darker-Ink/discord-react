import { isEqual } from '@discord/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

interface DraftState<Values> {
  changes: Partial<Values>;
  isSaving: boolean;

  /** Why the last try to save it failed. */
  error: unknown;
}

const hasChanges = <Values extends object>(changes: Partial<Values>, saved: Values) => {
  return (Object.keys(changes) as (keyof Values)[]).some((key) => key in saved && !isEqual(changes[key], saved[key]));
};

/** What's changed on a page and not saved yet. It's outside of the page because the bar at the bottom needs it too. */
export const createDraft = <Values extends object>() => {
  const empty: DraftState<Values> = { changes: {}, isSaving: false, error: undefined };
  const store = createStore(() => empty);

  return {
    change: (changes: Partial<Values>) => {
      store.setState((state) => ({ changes: { ...state.changes, ...changes } }));
    },

    reset: () => store.setState(empty),

    /**
     * The changes are gone once `request` is through, so it has to wait until they're in the stores.
     * Tells whether that worked.
     */
    save: async (request: () => Promise<unknown>) => {
      store.setState({ isSaving: true, error: undefined });

      try {
        await request();
        store.setState(empty);

        return true;
      } catch (error) {
        store.setState({ isSaving: false, error });

        return false;
      }
    },

    /** For outside of components. */
    getValues: (saved: Values): Values => ({ ...saved, ...store.getState().changes }),

    hasChanges: (saved: Values) => hasChanges(store.getState().changes, saved),

    useState: () => useStore(store),

    /** What was saved before, with the changes. */
    useValues: (saved: Values): Values => {
      const changes = useStore(store, (state) => state.changes);

      return useMemo(() => ({ ...saved, ...changes }), [saved, changes]);
    },

    useHasChanges: (saved: Values | undefined) => {
      return useStore(store, ({ changes }) => saved !== undefined && hasChanges(changes, saved));
    },
  };
};
