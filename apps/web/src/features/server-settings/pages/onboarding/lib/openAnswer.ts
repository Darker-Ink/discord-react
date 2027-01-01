import { MaxCount, type Guild, type OnboardingOption, type OnboardingPrompt } from '@discord/core';
import { answersToDropdown } from '@/features/server-settings/lib/settingsConfirms';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { getGuildChannels } from '@/shared/lib/guildData';
import { changePrompt, questionsDraft } from './questionsDraft';
import { getSavedOnboarding } from './savedOnboarding';

const open = (guild: Guild, prompt: OnboardingPrompt, answer?: OnboardingOption) => {
  const { prompts } = questionsDraft.getValues(getSavedOnboarding(guild.id));
  const change = (options: OnboardingOption[]) => changePrompt(guild, prompt.id, { options });

  void serverSettingsModals.onboardingAnswer.open({
    guildId: guild.id,
    channels: getGuildChannels(guild.id),
    roles: Object.values(guild.roles),
    questions: prompts,
    question: prompt,
    answer: answer,

    onSave: (saved) => {
      change(
        answer ? prompt.options.map((option) => (option === answer ? saved : option)) : [...prompt.options, saved],
      );
    },

    onRemove: answer && (() => change(prompt.options.filter((option) => option !== answer))),
  });
};

export const openAnswer = open;

export const openNewAnswer = (guild: Guild, prompt: OnboardingPrompt) => {
  if (prompt.options.length + 1 === MaxCount.OnboardingAnswerCards) {
    void answersToDropdown.open({ onConfirm: () => open(guild, prompt) });
  } else {
    open(guild, prompt);
  }
};
