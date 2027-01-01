import { omit } from '@core/lib';
import type { AppActivity } from '@core/types';
import { createEventStore } from './createEventStore';

export interface AppActivitiesState {
  /** What the programs on this device show in the user's status, by their connection. */
  activities: Record<string, AppActivity>;
}

const EMPTY: AppActivitiesState = { activities: {} };

export const createAppActivitiesStore = createEventStore<AppActivitiesState>({
  initialState: EMPTY,
  handlers: {
    LOGOUT: () => EMPTY,

    APP_ACTIVITY_CHANGE: ({ activities }, { connectionId, activity }) => ({
      activities: activity ? { ...activities, [connectionId]: activity } : omit(activities, connectionId),
    }),
  },
});
