import { MaxCount, isEqual, type Guild, type OnboardingPrompt } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { createDraft } from '@/shared/lib/draft';
import { client } from '@/shared/lib/client';
import {
  isDefaultPrompt,
  removeDeleted,
  splitPrompts,
  toSentPrompt,
  validatePrompt,
  type QuestionErrors,
} from './questions';
import { getSavedOnboarding } from './savedOnboarding';
import { showTooManyQuestions, withErrorWindow } from './saveErrors';

interface QuestionsValues {
  prompts: OnboardingPrompt[];
}

export const questionsDraft = createDraft<QuestionsValues>();

/** By the id of the question. */
type AllErrors = Record<string, QuestionErrors | null>;

const errorStore = createStore<{ errors: AllErrors }>(() => ({ errors: {} }));

const setErrors = (errors: AllErrors) => errorStore.setState({ errors });

export const useQuestionErrors = (promptId: string) => useStore(errorStore, ({ errors }) => errors[promptId]);

export const useHasQuestionErrors = () => {
  return useStore(errorStore, ({ errors }) => Object.values(errors).some((error) => error !== null));
};

export const resetQuestions = () => {
  questionsDraft.reset();
  setErrors({});
};

const getPrompts = (guildId: string) => questionsDraft.getValues(getSavedOnboarding(guildId)).prompts;

const validateAll = (guild: Guild, prompts: OnboardingPrompt[]): AllErrors => {
  return Object.fromEntries(prompts.map((prompt) => [prompt.id, validatePrompt(guild, prompts, prompt)]));
};

/** New questions aren't complained about right away. */
export const changePrompts = (guild: Guild, prompts: OnboardingPrompt[], { isChecked = true } = {}) => {
  const { preJoin, postJoin } = splitPrompts(prompts);

  questionsDraft.change({ prompts: [...preJoin, ...postJoin] });

  if (isChecked) {
    setErrors(validateAll(guild, prompts));
  }
};

export const changePrompt = (guild: Guild, promptId: string, changes: Partial<OnboardingPrompt>) => {
  changePrompts(
    guild,
    getPrompts(guild.id).map((prompt) => (prompt.id === promptId ? { ...prompt, ...changes } : prompt)),
  );
};

export const removePrompt = (guild: Guild, promptId: string) => {
  changePrompts(
    guild,
    getPrompts(guild.id).filter(({ id }) => id !== promptId),
  );
};

interface SaveOptions {
  /** The question that the server starts with may stay without answers. */
  allowsDefault?: boolean;
}

/** What to send. Null when something's wrong with it, which the questions say then. */
export const preparePrompts = (guild: Guild, { allowsDefault = false }: SaveOptions = {}) => {
  const saved = getSavedOnboarding(guild.id).prompts;
  const prompts = getPrompts(guild.id);

  const changed = prompts.filter((prompt) => {
    return !isEqual(
      prompt,
      saved.find(({ id }) => id === prompt.id),
    );
  });

  const isOnlyDefault = allowsDefault && changed.length === 1 && isDefaultPrompt(changed[0]!);
  const checked = isOnlyDefault ? [] : changed;
  const prepared = prompts.map((prompt) => (checked.includes(prompt) ? removeDeleted(guild, prompt) : prompt));
  const errors = validateAll(guild, prepared);
  const shownErrors = Object.fromEntries(checked.map(({ id }) => [id, errors[id] ?? null]));

  setErrors(shownErrors);

  if (Object.values(shownErrors).some(Boolean)) {
    return null;
  }

  if (splitPrompts(prepared).preJoin.length > MaxCount.PreJoinQuestions) {
    showTooManyQuestions(MaxCount.PreJoinQuestions);

    return null;
  }

  return prepared.map(toSentPrompt);
};

/** Resolves with whether there's nothing left to save. */
export const saveQuestions = async (guild: Guild, options?: SaveOptions) => {
  if (!questionsDraft.hasChanges(getSavedOnboarding(guild.id))) {
    return true;
  }

  const prompts = preparePrompts(guild, options);

  return (
    prompts !== null &&
    questionsDraft.save(() => withErrorWindow(() => client.community.updateOnboarding(guild.id, { prompts })))
  );
};
