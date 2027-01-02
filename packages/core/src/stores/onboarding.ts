import { omit, toLoaded, type Loadable } from '@core/lib';
import type { NewMemberWelcome, Onboarding } from '@core/types';
import { createEventStore } from './createEventStore';

/** `cover` is the first page, and a number the index of a question. */
export type OnboardingStep = 'cover' | 'rules' | number;

/**
 * - `started`: the questions are loading
 * - `ready`: the user has to answer them
 * - `completed`: they're done
 * - `notNeeded`: the server asks nothing
 */
export type OnboardingStatus = 'started' | 'ready' | 'completed' | 'notNeeded';

export interface GuildOnboarding extends Loadable<Onboarding> {
  /** Missing when the user doesn't have to go through it. */
  status?: OnboardingStatus;

  step: OnboardingStep;

  /** Ids of picked options. Also the ones that aren't saved yet. */
  responses: string[];

  /** Options that were switched on or off and aren't saved yet. */
  unsaved: Record<string, boolean>;
}

export interface OnboardingState {
  /** By server id. */
  onboarding: Record<string, GuildOnboarding>;

  /** The user's own state in servers that they look at as a new member. */
  hidden: Record<string, GuildOnboarding | undefined>;

  /** The server guides, by server id. */
  welcomes: Record<string, Loadable<NewMemberWelcome>>;

  /** Server id, then the channels where the user did what new members should do. */
  completedActions: Record<string, Record<string, boolean>>;
}

const EMPTY: OnboardingState = { onboarding: {}, hidden: {}, welcomes: {}, completedActions: {} };
const NEW: GuildOnboarding = { isLoading: false, step: 'cover', responses: [], unsaved: {} };

const update = ({ onboarding }: OnboardingState, guildId: string, change: Partial<GuildOnboarding>) => ({
  onboarding: { ...onboarding, [guildId]: { ...NEW, ...onboarding[guildId], ...change } },
});

/** What was saved, with what the user changed since then. */
const mergeResponses = (saved: string[], unsaved: Record<string, boolean>) => {
  const added = Object.keys(unsaved).filter((id) => unsaved[id] && !saved.includes(id));

  return [...saved.filter((id) => unsaved[id] !== false), ...added];
};

export const createOnboardingStore = createEventStore<OnboardingState>({
  initialState: EMPTY,
  handlers: {
    READY: () => EMPTY,

    ONBOARDING_CHANGE: (state, { guildId, onboarding }) => {
      const { status, unsaved } = state.onboarding[guildId] ?? NEW;
      const { value, isLoading, error } = onboarding;

      if (isLoading || !value) {
        return update(state, guildId, { ...onboarding, ...(error !== undefined && status && { status: 'notNeeded' }) });
      }

      if (status === 'started') {
        const isAsked = value.enabled && value.prompts.some(({ in_onboarding: isAsked }) => isAsked);

        return update(state, guildId, {
          ...onboarding,
          status: isAsked ? 'ready' : 'notNeeded',
          responses: guildId in state.hidden ? [] : (value.responses ?? []),
          unsaved: {},
        });
      }

      return update(state, guildId, { ...onboarding, responses: mergeResponses(value.responses ?? [], unsaved) });
    },

    ONBOARDING_START: (state, { guildId }) => update(state, guildId, { status: 'started', step: 'cover' }),

    // Like for a new member, nothing is picked yet.
    NEW_MEMBER_VIEW_START: (state, { guildId }) => ({
      ...update({ ...state, onboarding: omit(state.onboarding, guildId) }, guildId, { status: 'started' }),
      hidden: { ...state.hidden, [guildId]: state.onboarding[guildId] },
    }),

    NEW_MEMBER_VIEW_STOP: ({ onboarding, hidden }, { guildId }) => {
      const own = hidden[guildId];

      return {
        onboarding: own ? { ...onboarding, [guildId]: own } : omit(onboarding, guildId),
        hidden: omit(hidden, guildId),
      };
    },

    ONBOARDING_STEP: (state, { guildId, step }) => update(state, guildId, { step }),
    ONBOARDING_COMPLETE: (state, { guildId }) => update(state, guildId, { status: 'completed' }),

    ONBOARDING_RESPOND: (state, { guildId, optionIds, removedOptionIds }) => {
      const { responses, unsaved } = state.onboarding[guildId] ?? NEW;

      const changes = {
        ...unsaved,
        ...Object.fromEntries(removedOptionIds.map((id) => [id, false])),
        ...Object.fromEntries(optionIds.map((id) => [id, true])),
      };

      return update(state, guildId, { responses: mergeResponses(responses, changes), unsaved: changes });
    },

    ONBOARDING_RESPONSES_SAVED: (state, { guildId, responses, promptsSeen, optionsSeen }) => {
      const known = state.onboarding[guildId];

      if (!known?.value) {
        return state;
      }

      // Changes made while it was being saved are still to be saved.
      const unsaved = Object.fromEntries(
        Object.entries(known.unsaved).filter(([id, isPicked]) => responses.includes(id) !== isPicked),
      );

      return update(state, guildId, {
        ...toLoaded({
          ...known.value,
          responses,
          onboarding_prompts_seen: promptsSeen,
          onboarding_responses_seen: optionsSeen,
        }),

        responses: mergeResponses(responses, unsaved),
        unsaved,
      });
    },

    NEW_MEMBER_WELCOME_CHANGE: ({ welcomes }, { guildId, welcome }) => ({
      welcomes: { ...welcomes, [guildId]: welcome },
    }),

    NEW_MEMBER_ACTIONS_CHANGE: ({ completedActions }, { guildId, channelIds }) => ({
      completedActions: {
        ...completedActions,
        [guildId]: { ...completedActions[guildId], ...Object.fromEntries(channelIds.map((id) => [id, true])) },
      },
    }),

    GUILD_DELETE: (state, { id, unavailable }) => {
      return unavailable
        ? state
        : {
            onboarding: omit(state.onboarding, id),
            hidden: omit(state.hidden, id),
            welcomes: omit(state.welcomes, id),
            completedActions: omit(state.completedActions, id),
          };
    },

    LOGOUT: () => EMPTY,
  },
});
