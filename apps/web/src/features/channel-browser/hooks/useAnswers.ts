import type { OnboardingPrompt } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The ids of what the user picked in a question, saved or not. */
export const useAnswers = (guildId: string, { options }: OnboardingPrompt) => {
  return useClientStore('onboarding', ({ onboarding }) => {
    const responses = onboarding[guildId]?.responses ?? [];

    return options.map(({ id }) => id).filter((id) => responses.includes(id));
  });
};
