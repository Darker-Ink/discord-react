import { ClientGuildFeature, HOUR, MemberFlags, Routes } from '@core/constants';
import { hasGuildFeature } from '@core/guilds';
import type { OnboardingStep } from '@core/stores';
import type { NewMemberWelcome, Onboarding, OnboardingPrompt } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

/** Picking several options in a row becomes one request. */
const SAVE_DELAY = 1000;

interface SavedResponses {
  onboarding_responses: string[];
  onboarding_prompts_seen: Record<string, number>;
  onboarding_responses_seen: Record<string, number>;
}

/** The questions for new members, "Channels & Roles" and the server guide. */
export const createOnboardingActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /** By server id. */
  const actionRequests = new Map<string, Promise<void>>();

  const getOnboarding = (guildId: string) => stores.onboarding.getState().onboarding[guildId];

  const load = createLoader<Onboarding>(context, {
    get: getOnboarding,
    set: (guildId, onboarding) => dispatcher.dispatch('ONBOARDING_CHANGE', { guildId, onboarding }),
    request: (guildId) => rest.get(Routes.guilds.onboarding(guildId)),
    maxAge: HOUR,
  });

  /** Tells Discord which options are picked, and that the user saw the questions. */
  const save = async (guildId: string, { isJoining = false } = {}) => {
    const onboarding = getOnboarding(guildId);

    clearTimeout(saveTimers.get(guildId));
    saveTimers.delete(guildId);

    if (!onboarding?.value) {
      return;
    }

    const prompts = onboarding.value.prompts.filter((prompt) => !isJoining || prompt.in_onboarding);
    const options = prompts.flatMap((prompt) => prompt.options);
    const now = Date.now();

    const body: SavedResponses = {
      onboarding_responses: options.map(({ id }) => id).filter((id) => onboarding.responses.includes(id)),
      onboarding_prompts_seen: Object.fromEntries(prompts.map(({ id }) => [id, now])),
      onboarding_responses_seen: Object.fromEntries(options.map(({ id }) => [id, now])),
    };

    // The first answers are sent in another way than changes to them.
    const send = isJoining ? rest.post : rest.put;
    const saved = await send<SavedResponses | undefined>(Routes.guilds.onboardingResponses(guildId), { body });

    if (saved) {
      dispatcher.dispatch('ONBOARDING_RESPONSES_SAVED', {
        guildId,
        responses: saved.onboarding_responses,
        promptsSeen: saved.onboarding_prompts_seen,
        optionsSeen: saved.onboarding_responses_seen,
      });
    }
  };

  dispatcher.subscribe('LOGOUT', () => {
    saveTimers.forEach(clearTimeout);
    saveTimers.clear();
  });

  const loadActions = async (guildId: string) => {
    try {
      const { channel_actions: actions = {} } =
        (await rest.get<{ channel_actions?: Record<string, { completed: boolean }> } | undefined>(
          Routes.guilds.newMemberActions(guildId),
        )) ?? {};

      dispatcher.dispatch('NEW_MEMBER_ACTIONS_CHANGE', {
        guildId,
        channelIds: Object.keys(actions).filter((channelId) => actions[channelId].completed),
      });
    } catch {
      // It's asked for again when the guide or a channel is opened.
    } finally {
      actionRequests.delete(guildId);
    }
  };

  const completeAction = (guildId: string, channelId: string) => {
    dispatcher.dispatch('NEW_MEMBER_ACTIONS_CHANGE', { guildId, channelIds: [channelId] });
  };

  return {
    load,

    /** Call it when a server is opened. It starts the questions if the user still has to answer them. */
    startIfNeeded: async (guildId: string) => {
      const guild = stores.guilds.getState().guilds[guildId];
      const userId = stores.currentUser.getState().user?.id ?? '';
      const member = stores.members.getState().members[guildId]?.[userId];
      const isCompleted = ((member?.flags ?? 0) & MemberFlags.CompletedOnboarding) !== 0;

      if (
        !guild ||
        !member ||
        isCompleted ||
        getOnboarding(guildId)?.status ||
        !hasGuildFeature(guild, ClientGuildFeature.GuildOnboarding)
      ) {
        return;
      }

      dispatcher.dispatch('ONBOARDING_START', { guildId });
      await load(guildId, { force: true });
    },

    setStep: (guildId: string, step: OnboardingStep) => dispatcher.dispatch('ONBOARDING_STEP', { guildId, step }),

    /** Of questions with one answer, the others are switched off. It's saved a moment later unless the user is joining. */
    setOption: (guildId: string, prompt: OnboardingPrompt, optionId: string, isPicked: boolean) => {
      const others = prompt.options.map(({ id }) => id).filter((id) => id !== optionId);

      dispatcher.dispatch('ONBOARDING_RESPOND', {
        guildId,
        optionIds: isPicked ? [optionId] : [],
        removedOptionIds: isPicked ? (prompt.single_select ? others : []) : [optionId],
      });

      if (getOnboarding(guildId)?.status === 'ready') {
        return;
      }

      clearTimeout(saveTimers.get(guildId));

      // What wasn't saved stays in the store, so the next change sends it too.
      saveTimers.set(
        guildId,
        setTimeout(() => void save(guildId).catch(() => undefined), SAVE_DELAY),
      );
    },

    save,

    /** Saves the answers and ends the questions. Discord gives the roles and channels then. */
    complete: async (guildId: string) => {
      await save(guildId, { isJoining: true });
      dispatcher.dispatch('ONBOARDING_COMPLETE', { guildId });
    },

    loadServerGuide: createLoader<NewMemberWelcome>(context, {
      get: (guildId) => stores.onboarding.getState().welcomes[guildId],
      set: (guildId, welcome) => dispatcher.dispatch('NEW_MEMBER_WELCOME_CHANGE', { guildId, welcome }),
      request: (guildId) => rest.get(Routes.guilds.newMemberWelcome(guildId)),
    }),

    /** Gets which of the things for new members the user did. It's only asked for once. */
    loadCompletedActions: async (guildId: string) => {
      if (stores.onboarding.getState().completedActions[guildId]) {
        return;
      }

      const current = actionRequests.get(guildId) ?? loadActions(guildId);

      actionRequests.set(guildId, current);
      await current;
    },

    completeAction: async (guildId: string, channelId: string) => {
      completeAction(guildId, channelId);
      await rest.post(Routes.guilds.completeNewMemberAction(guildId, channelId));
    },
  };
};
