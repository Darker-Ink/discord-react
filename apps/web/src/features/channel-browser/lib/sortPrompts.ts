import type { Onboarding, OnboardingOption, OnboardingPrompt } from '@discord/core';

export const isUnseen = ({ id }: OnboardingOption, { onboarding_responses_seen: seen = {} }: Onboarding) => {
  return !(id in seen);
};

export const isNewPrompt = ({ id }: OnboardingPrompt, { onboarding_prompts_seen: seen = {} }: Onboarding) => {
  return !(id in seen);
};

/** What's new goes first, and what was already asked while joining last. */
export const sortPrompts = (onboarding: Onboarding) => {
  const { prompts } = onboarding;

  const added = prompts.filter((prompt) => isNewPrompt(prompt, onboarding));
  const known = prompts.filter((prompt) => !added.includes(prompt));
  const extended = known.filter(({ options }) => options.some((option) => isUnseen(option, onboarding)));
  const others = known.filter((prompt) => !extended.includes(prompt));

  const newOptions = extended.flatMap(({ options }) => options).filter((option) => isUnseen(option, onboarding));

  return {
    newPrompts: [...added, ...extended],
    newCount: added.length + newOptions.length,
    otherPrompts: [
      ...others.filter((prompt) => !prompt.in_onboarding),
      ...others.filter((prompt) => prompt.in_onboarding),
    ],
  };
};
