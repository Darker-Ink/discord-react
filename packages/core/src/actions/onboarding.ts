import {
  ChannelOverrideFlags,
  ClientGuildFeature,
  GuildSettingsFlags,
  HOUR,
  MemberFlags,
  Routes,
} from '@core/constants';
import { hasGuildFeature } from '@core/guilds';
import { getOverride } from '@core/unreads';
import type { OnboardingStep } from '@core/stores';
import type { GuildSettings, NewMemberWelcome, Onboarding, OnboardingOption, OnboardingPrompt } from '@core/types';
import type { ActionContext } from './context';
import { applyChanges, createDefaultSettings } from './guildSettings/createSettingsSaver';
import { createLoader } from './createLoader';

/** Picking several options in a row becomes one request. */
const SAVE_DELAY = 1000;

interface SavedResponses {
  onboarding_responses: string[];
  onboarding_prompts_seen: Record<string, number>;
  onboarding_responses_seen: Record<string, number>;
}

/** The questions for new members, "Channels & Roles" and the server guide. */
/** Its lists are null until someone sets the guide up. */
type WelcomeResponse = Omit<NewMemberWelcome, 'new_member_actions' | 'resource_channels'> & {
  new_member_actions: NewMemberWelcome['new_member_actions'] | null;
  resource_channels: NewMemberWelcome['resource_channels'] | null;
};

export const createOnboardingActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /** By server id. */
  const actionRequests = new Map<string, Promise<void>>();

  const getOnboarding = (guildId: string) => stores.onboarding.getState().onboarding[guildId];

  /** While the user only looks at what new members see, nothing is sent. */
  const isOnlyLooking = (guildId: string) => Boolean(stores.viewedRoles.getState().newMembers[guildId]);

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

    if (!onboarding?.value || isOnlyLooking(guildId)) {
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

  const getAnswers = (guildId: string, { options }: OnboardingPrompt) => {
    const responses = getOnboarding(guildId)?.responses ?? [];

    return options.filter(({ id }) => responses.includes(id));
  };

  const without = (ids: string[], others: string[]) => ids.filter((id) => !others.includes(id));

  const showSettings = (guildId: string, settings: GuildSettings) => {
    if (isOnlyLooking(guildId)) {
      dispatcher.dispatch('NEW_MEMBER_SETTINGS_CHANGE', { guildId, settings });
    } else {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', settings);
    }
  };

  /** Discord gives these itself once the answers are saved. The user sees them right away. */
  const showChanges = (guildId: string, before: OnboardingOption[], after: OnboardingOption[]) => {
    const added = after.filter((option) => !before.includes(option));

    const [oldRoles, keptRoles, newRoles] = [before, after, added].map((options) =>
      options.flatMap((option) => option.role_ids),
    );

    const [oldChannels, keptChannels, newChannels] = [before, after, added].map((options) =>
      options.flatMap((option) => option.channel_ids),
    );

    const removedRoles = without(oldRoles, keptRoles);

    if (isOnlyLooking(guildId)) {
      const roleIds = stores.viewedRoles.getState().roleIds[guildId] ?? [];

      dispatcher.dispatch('VIEWED_ROLES_CHANGE', {
        guildId,
        roleIds: [...new Set([...without(roleIds, removedRoles), ...newRoles])],
      });
    } else {
      dispatcher.dispatch('MEMBER_ROLES_CHANGE', {
        guildId,
        userId: stores.currentUser.getState().user?.id ?? '',
        addedIds: newRoles,
        removedIds: removedRoles,
      });
    }

    const settings = stores.guildSettings.getState().settings[guildId] ?? createDefaultSettings(guildId);
    const { OptInEnabled } = ChannelOverrideFlags;
    const getFlags = (channelId: string) => getOverride(settings, channelId)?.flags ?? 0;

    const overrides = Object.fromEntries([
      ...newChannels.map((id) => [id, { flags: getFlags(id) | OptInEnabled }]),
      ...without(oldChannels, keptChannels).map((id) => [id, { flags: getFlags(id) & ~OptInEnabled }]),
    ]);

    showSettings(guildId, applyChanges(settings, { own: {}, overrides }));
  };

  /** What Discord does when a new member sent the answers, for someone who only looks at it. */
  const pretendToComplete = (guildId: string) => {
    const { value } = getOnboarding(guildId) ?? {};

    const answers = (value?.prompts ?? [])
      .filter((prompt) => prompt.in_onboarding)
      .flatMap((prompt) => getAnswers(guildId, prompt));

    const defaultIds = value?.enabled ? value.default_channel_ids : [];
    const channelIds = [...answers.flatMap((option) => option.channel_ids), ...defaultIds];
    const settings = stores.guildSettings.getState().settings[guildId] ?? createDefaultSettings(guildId);

    dispatcher.dispatch('VIEWED_ROLES_CHANGE', {
      guildId,
      roleIds: [...new Set(answers.flatMap((option) => option.role_ids))],
    });

    showSettings(
      guildId,
      applyChanges(settings, {
        own: { flags: defaultIds.length > 0 ? GuildSettingsFlags.OptInChannelsOn : 0 },
        overrides: Object.fromEntries(channelIds.map((id) => [id, { flags: ChannelOverrideFlags.OptInEnabled }])),
      }),
    );

    dispatcher.dispatch('ONBOARDING_COMPLETE', { guildId });
  };

  return {
    load,

    /** Starts the questions if the user still has to answer them. `isRetry` asks again when that didn't work before. */
    startIfNeeded: async (guildId: string, { isRetry = false } = {}) => {
      const guild = stores.guilds.getState().guilds[guildId];
      const userId = stores.currentUser.getState().user?.id ?? '';
      const member = stores.members.getState().members[guildId]?.[userId];
      const isCompleted = ((member?.flags ?? 0) & MemberFlags.CompletedOnboarding) !== 0;
      const status = getOnboarding(guildId)?.status;

      if (
        !guild ||
        !member ||
        isCompleted ||
        (status && !(isRetry && status === 'notNeeded')) ||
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

      const before = getAnswers(guildId, prompt);

      dispatcher.dispatch('ONBOARDING_RESPOND', {
        guildId,
        optionIds: isPicked ? [optionId] : [],
        removedOptionIds: isPicked ? (prompt.single_select ? others : []) : [optionId],
      });

      if (getOnboarding(guildId)?.status === 'ready') {
        return;
      }

      showChanges(guildId, before, getAnswers(guildId, prompt));

      if (isOnlyLooking(guildId)) {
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

    /** Sends the answers. Discord gives the roles and channels then, and says so in the user's member flags. */
    complete: async (guildId: string) => {
      if (isOnlyLooking(guildId)) {
        pretendToComplete(guildId);
      } else {
        await save(guildId, { isJoining: true });
      }
    },

    /** Shows the server as if the user just joined, with its questions. Stop it with `views.viewAsRoles`. */
    startLooking: async (guildId: string) => {
      dispatcher.dispatch('NEW_MEMBER_VIEW_START', { guildId });
      await load(guildId, { force: true });
    },

    /** Ends the questions. */
    finish: (guildId: string) => dispatcher.dispatch('ONBOARDING_COMPLETE', { guildId }),

    loadServerGuide: createLoader<NewMemberWelcome>(context, {
      get: (guildId) => stores.onboarding.getState().welcomes[guildId],
      set: (guildId, welcome) => dispatcher.dispatch('NEW_MEMBER_WELCOME_CHANGE', { guildId, welcome }),

      request: async (guildId) => {
        const welcome = await rest.get<WelcomeResponse>(Routes.guilds.newMemberWelcome(guildId));

        return {
          ...welcome,
          new_member_actions: welcome.new_member_actions ?? [],
          resource_channels: welcome.resource_channels ?? [],
        };
      },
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
      if (isOnlyLooking(guildId)) {
        return;
      }

      completeAction(guildId, channelId);
      await rest.post(Routes.guilds.completeNewMemberAction(guildId, channelId));
    },
  };
};
