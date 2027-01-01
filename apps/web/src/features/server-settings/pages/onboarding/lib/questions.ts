import { isEqual, MaxCount, type Guild, type OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildOnboardingPromptType } from 'discord-api-types/v10';
import { getAnswerError } from '@/features/server-settings/lib/onboarding';
import { getChannel } from '@/shared/lib/guildData';

export interface QuestionErrors {
  title?: string;

  /** About all of its answers. */
  answers?: string;

  /** About one answer, in the order of the answers. */
  byAnswer: (string | undefined)[];
}

/** New ones have a made up id until they're saved. */
export const createPrompt = (isPreJoin: boolean, title = ''): OnboardingPrompt => ({
  id: String(Date.now()),
  title,
  options: [],
  single_select: false,
  required: false,
  in_onboarding: isPreJoin,
  type: GuildOnboardingPromptType.MultipleChoice,
});

/** What a server without questions starts with. */
export const createDefaultPrompt = () => createPrompt(true, intl.string(t.ONBOARDING_PROMPT_DEFAULT_TITLE));

export const isDefaultPrompt = (prompt: OnboardingPrompt) => {
  return prompt.options.length === 0 && isEqual({ ...createDefaultPrompt(), id: prompt.id }, prompt);
};

export const isPreJoin = ({ in_onboarding: isAskedFirst }: OnboardingPrompt) => isAskedFirst;

/** Those that are asked before joining are always the first ones. */
export const splitPrompts = (prompts: OnboardingPrompt[]) => ({
  preJoin: prompts.filter(isPreJoin),
  postJoin: prompts.filter((prompt) => !isPreJoin(prompt)),
});

/** Channels and roles can be deleted after they were picked. */
export const removeDeleted = (guild: Guild, prompt: OnboardingPrompt): OnboardingPrompt => {
  const options = prompt.options.map((option) => ({
    ...option,
    channel_ids: option.channel_ids.filter((id) => getChannel(id)),
    role_ids: option.role_ids.filter((id) => guild.roles[id]),
  }));

  return {
    ...prompt,
    options,

    type:
      options.length >= MaxCount.OnboardingAnswerCards
        ? GuildOnboardingPromptType.Dropdown
        : GuildOnboardingPromptType.MultipleChoice,
  };
};

export const validatePrompt = (
  guild: Guild,
  prompts: OnboardingPrompt[],
  prompt: OnboardingPrompt,
): QuestionErrors | null => {
  const { title, options } = prompt;
  const known = removeDeleted(guild, prompt);

  const errors: QuestionErrors = {
    title: title ? undefined : intl.string(t.ONBOARDING_PROMPT_TITLE_REQUIRED),
    answers: options.length > 0 ? undefined : intl.string(t.ONBOARDING_PROMPT_ANSWER_REQUIRED),
    byAnswer: known.options.map((option) => getAnswerError(option, prompt, prompts)),
  };

  return errors.title || errors.answers || errors.byAnswer.some(Boolean) ? errors : null;
};

/** How the API takes it. */
export const toSentPrompt = (prompt: OnboardingPrompt): OnboardingPrompt => ({
  ...prompt,

  options: prompt.options.map((option) => ({
    ...option,
    description: option.description ?? '',
    emoji_id: option.emoji?.id,
    emoji_name: option.emoji?.name,
    emoji_animated: option.emoji?.animated,
  })),
});
