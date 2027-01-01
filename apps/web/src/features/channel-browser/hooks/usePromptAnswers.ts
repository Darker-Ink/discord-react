import type { Guild, OnboardingPrompt } from '@discord/core';
import { useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What the user picked in a question. A required one always keeps an answer. */
export const usePromptAnswers = (guild: Guild, prompt: OnboardingPrompt) => {
  const [hasError, setError] = useState(false);
  const [justPicked, setJustPicked] = useState<string[]>([]);
  const ids = prompt.options.map(({ id }) => id);

  const answers = useClientStore('onboarding', ({ onboarding }) => {
    return (onboarding[guild.id]?.responses ?? []).filter((id) => ids.includes(id));
  });

  const pick = (optionId: string, isPicked: boolean) => {
    if (!isPicked && prompt.required && answers.length === 1) {
      setError(true);

      return;
    }

    client.onboarding.setOption(guild.id, prompt, optionId, isPicked);

    setError(false);

    setJustPicked((known) => {
      const others = known.filter((id) => id !== optionId);

      return isPicked ? [...(prompt.single_select ? [] : others), optionId] : others;
    });
  };

  return { answers, hasError, justPicked: prompt.options.filter(({ id }) => justPicked.includes(id)), pick };
};
