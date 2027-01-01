import type { APIGuildWelcomeScreen } from 'discord-api-types/v10';
import { omit, toLoaded, type Loadable } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface WelcomeScreensState {
  /** By server id. */
  screens: Record<string, Loadable<APIGuildWelcomeScreen>>;

  /** Servers whose welcome screen was shown. */
  seenIds: string[];
}

export const createWelcomeScreensStore = createEventStore<WelcomeScreensState>({
  initialState: { screens: {}, seenIds: [] },
  handlers: {
    WELCOME_SCREEN_CHANGE: ({ screens }, { guildId, screen }) => ({ screens: { ...screens, [guildId]: screen } }),

    WELCOME_SCREEN_SEEN: ({ seenIds }, { guildId }) => ({
      seenIds: seenIds.includes(guildId) ? seenIds : [...seenIds, guildId],
    }),

    INVITE_CHANGE: (state, { invite }) => {
      const guild = invite.value?.guild;

      return guild?.welcome_screen
        ? { screens: { ...state.screens, [guild.id]: toLoaded(guild.welcome_screen) } }
        : state;
    },

    GUILD_DELETE: (state, { id, unavailable }) => {
      return unavailable
        ? state
        : { screens: omit(state.screens, id), seenIds: state.seenIds.filter((seenId) => seenId !== id) };
    },

    LOGOUT: () => ({ screens: {}, seenIds: [] }),
  },
});
