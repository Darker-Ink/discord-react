import type { Loadable } from '@core/lib';
import type { ProfileWidget } from '@core/types';
import { createEventStore } from './createEventStore';

/** Ids of games that Discord thinks the user would put on their profile. */
export interface SuggestedGames {
  played: string[];
  wantToPlay: string[];
}

export interface ProfileWidgetsState {
  /** The user's own widgets while they edit them. Null when they don't. */
  draft: ProfileWidget[] | null;

  /** How they were before the first change. */
  saved: ProfileWidget[] | null;

  isSaving: boolean;
  suggestions: Loadable<SuggestedGames>;
}

const EMPTY: ProfileWidgetsState = { draft: null, saved: null, isSaving: false, suggestions: { isLoading: false } };

/** For editing one's own widgets. The saved ones are part of each profile. */
export const createProfileWidgetsStore = createEventStore<ProfileWidgetsState>({
  initialState: EMPTY,
  handlers: {
    WIDGET_DRAFT_CHANGE: (state, { draft, saved }) => ({ draft, saved: draft && (state.saved ?? saved ?? []) }),
    WIDGET_SAVING_CHANGE: (_state, { isSaving }) => ({ isSaving }),
    SUGGESTED_GAMES_CHANGE: (_state, { suggestions }) => ({ suggestions }),
    LOGOUT: () => EMPTY,
  },
});
