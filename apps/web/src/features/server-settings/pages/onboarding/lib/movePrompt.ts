import { MaxCount, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';
import { splitPrompts } from './questions';
import { changePrompts, questionsDraft } from './questionsDraft';
import { getSavedOnboarding } from './savedOnboarding';

const cannotMove = defineAlert(() => ({
  title: intl.string(t.ONBOARDING_QUESTIONS_CANNOT_MOVE),

  subtitle: intl.formatToPlainString(t.ONBOARDING_QUESTIONS_SAVE_TOO_MANY_PROMPTS_IN_ONBOARDING, {
    numQuestions: MaxCount.PreJoinQuestions,
  }),
}));

/** The place between both kinds of questions counts, so it's null in the list. */
export const movePrompt = (guild: Guild, { from, to }: { from: number; to: number }) => {
  const { preJoin, postJoin } = splitPrompts(questionsDraft.getValues(getSavedOnboarding(guild.id)).prompts);
  const rows = [...preJoin, null, ...postJoin];
  const moved = rows.toSpliced(from, 1).toSpliced(to, 0, rows[from] ?? null);
  const middle = moved.indexOf(null);

  if (middle > MaxCount.PreJoinQuestions) {
    void cannotMove.open();

    return;
  }

  changePrompts(
    guild,
    moved.flatMap((prompt, index) => {
      if (!prompt) {
        return [];
      }

      return index < middle ? { ...prompt, in_onboarding: true } : { ...prompt, in_onboarding: false, required: false };
    }),
  );
};
