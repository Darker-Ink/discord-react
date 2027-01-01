import type { Guild } from '@discord/core';
import { ClientGuildFeature, hasGuildFeature } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

export type OnboardingStep = 'landing' | 'safety' | 'channels' | 'questions' | 'guide' | 'review';

/** In the order that they're set up in the first time. */
const STEPS: OnboardingStep[] = ['landing', 'safety', 'channels', 'questions', 'guide', 'review'];

/** Without the introduction. */
export const SETUP_STEPS = STEPS.slice(1);

export const LAST_STEP = STEPS.at(-1);

/** Stays when the settings are closed, until those of another server are opened. */
const view = createStore<{ guildId: string; step: OnboardingStep }>(() => ({ guildId: '', step: 'landing' }));

export const useStep = (guildId: string) => {
  return useStore(view, (state) => (state.guildId === guildId ? state.step : 'landing'));
};

export const goToStep = (guildId: string, step: OnboardingStep) => view.setState({ guildId, step });

/** The one before or after it. */
export const moveStep = (guildId: string, from: OnboardingStep, by: 1 | -1) => {
  const next = STEPS[STEPS.indexOf(from) + by];

  if (next) {
    goToStep(guildId, next);
  }
};

/** Once it was switched on, each part has its own page with "Save". Before that it's one step after the other. */
export const isSetUp = (guild: Guild) => hasGuildFeature(guild, ClientGuildFeature.GuildOnboardingEverEnabled);
