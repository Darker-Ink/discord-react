import type { Guild } from '@discord/core';
import { resetDefaultChannels, saveDefaultChannels } from './channelsDraft';
import { guideDraft, saveGuide } from './guideDraft';
import { saveQuestions } from './questionsDraft';
import type { OnboardingStep } from './steps';

/** Resolves with whether there's nothing left to save. */
export const saveStep = async (guild: Guild, step: OnboardingStep) => {
  switch (step) {
    case 'channels':
      return saveDefaultChannels(guild);

    case 'questions':
      return saveQuestions(guild, { allowsDefault: true });

    case 'guide':
      return saveGuide(guild);

    default:
      return true;
  }
};

export const resetOnboarding = () => {
  resetDefaultChannels();
  guideDraft.reset();
};
