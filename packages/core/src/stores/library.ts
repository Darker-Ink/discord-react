import type { Loadable } from '@core/lib';
import type { LibraryEntry } from '@core/types';
import { createEventStore } from './createEventStore';

export interface LibraryState {
  /** Also what the user hid. Load it with `library.load`, and show it with `getLibraryGames`. */
  library: Loadable<LibraryEntry[]>;
}

const EMPTY: LibraryState = { library: { isLoading: false } };

const isSameEntry = (a: LibraryEntry, b: LibraryEntry) => {
  return a.application.id === b.application.id && a.branch_id === b.branch_id;
};

export const createLibraryStore = createEventStore<LibraryState>({
  initialState: EMPTY,
  handlers: {
    LIBRARY_CHANGE: (_state, { library }) => ({ library }),

    LIBRARY_APPLICATION_UPDATE: (state, entry) => {
      const { value } = state.library;

      // It's in the answer when the library is loaded.
      if (!value) {
        return state;
      }

      const isKnown = value.some((other) => isSameEntry(other, entry));

      return {
        library: {
          ...state.library,
          value: isKnown ? value.map((other) => (isSameEntry(other, entry) ? entry : other)) : [...value, entry],
        },
      };
    },

    LOGOUT: () => EMPTY,
  },
});
