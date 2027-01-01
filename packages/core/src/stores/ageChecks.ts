import type { Loadable } from '@core/lib';
import type { AgeCheckOptions } from '@core/types';
import { createEventStore } from './createEventStore';

/** What the user knows about their age is in `currentUser`, and what needs a check is in `account`. */
export interface AgeChecksState {
  /** The ways to do an age check. Load them with `ageChecks.loadOptions`. */
  options: Loadable<AgeCheckOptions>;
}

const EMPTY: AgeChecksState = { options: { isLoading: false } };

export const createAgeChecksStore = createEventStore<AgeChecksState>({
  initialState: EMPTY,
  handlers: {
    READY: () => EMPTY,
    AGE_CHECK_OPTIONS_CHANGE: (_state, { options }) => ({ options }),
    AGE_CHECK_STARTED: () => EMPTY,
    LOGOUT: () => EMPTY,
  },
});
