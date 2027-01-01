import { MaxCount, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { createPrompt, splitPrompts } from '@/features/server-settings/pages/onboarding/lib/questions';
import { changePrompts, questionsDraft } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { movePrompt } from '@/features/server-settings/pages/onboarding/lib/movePrompt';
import { SortableItem, useSortable } from '@/shared/components/Sortable';
import { AddQuestionButton } from './AddQuestionButton';
import { QuestionCard } from './QuestionCard';
import styles from './QuestionEditor.module.css';

interface QuestionEditorProps {
  guild: Guild;

  /** In the advanced mode, each kind has its own page. */
  only?: 'preJoin' | 'postJoin';

  /** Answers are below each other then. */
  isNarrow?: boolean;
}

/** The questions for new members: first the ones that are asked before joining, and then the others. */
export const QuestionEditor = ({ guild, only, isNarrow = false }: QuestionEditorProps) => {
  const { prompts } = questionsDraft.useValues(useSavedOnboarding(guild.id));
  const { preJoin, postJoin } = splitPrompts(prompts);

  // What's between both kinds is a place too: dragging a question over it makes it one of the others.
  const sortable = useSortable({
    count: prompts.length + 1,
    onMove: (from, to) => movePrompt(guild, { from, to }),
  });

  const add = (isPreJoin: boolean) => {
    const prompt = createPrompt(isPreJoin);

    changePrompts(guild, [...prompts, prompt], { isChecked: false });
  };

  return (
    <>
      {only !== 'postJoin' && (
        <>
          {!only && (
            <div>
              <Heading variant="heading-sm/semibold">{intl.string(t.ONBOARDING_QUESTIONS_PRE_JOIN_HEADER)}</Heading>

              <Text className={styles.text} variant="body-sm/normal" color="text-default">
                {intl.string(t.ONBOARDING_QUESTIONS_PRE_JOIN_SUBHEADER)}
              </Text>
            </div>
          )}

          {preJoin.map((prompt, index) => (
            <QuestionCard
              key={prompt.id}
              guild={guild}
              prompt={prompt}
              number={index + 1}
              sortable={sortable}
              index={index}
              isNarrow={isNarrow}
              showsChannelCount={only === 'preJoin'}
            />
          ))}
        </>
      )}

      <SortableItem
        sortable={sortable}
        index={preJoin.length}
        isVertical
        hasOwnSource
        className={styles.place}
        aria-label={intl.string(t.ONBOARDING_QUESTIONS_POST_JOIN_HEADER)}
      >
        {only !== 'postJoin' && preJoin.length < MaxCount.PreJoinQuestions && (
          <AddQuestionButton onClick={() => add(true)} />
        )}

        {only !== 'preJoin' && (
          <>
            <div className={styles.separator} />
            <Heading variant="heading-sm/semibold">{intl.string(t.ONBOARDING_QUESTIONS_POST_JOIN_HEADER)}</Heading>

            <Text className={styles.text} variant="body-sm/normal" color="text-default">
              {intl.string(t.ONBOARDING_QUESTIONS_POST_JOIN_SUBHEADER)}
            </Text>
          </>
        )}
      </SortableItem>

      {only !== 'preJoin' && (
        <>
          {postJoin.map((prompt, index) => (
            <QuestionCard
              key={prompt.id}
              guild={guild}
              prompt={prompt}
              number={preJoin.length + index + 1}
              sortable={sortable}
              index={preJoin.length + index + 1}
              isNarrow={false}
              showsChannelCount={false}
            />
          ))}

          {prompts.length < MaxCount.Questions && <AddQuestionButton onClick={() => add(false)} />}
        </>
      )}
    </>
  );
};
