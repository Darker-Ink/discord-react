import { MaxCount, type Guild, type OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { CirclePlusIcon, Clickable, Text } from 'discord-mana';
import { openAnswer, openNewAnswer } from '@/features/server-settings/pages/onboarding/lib/openAnswer';
import { changePrompt } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { SortableItem, useSortable } from '@/shared/components/Sortable';
import { AnswerCard } from './AnswerCard';
import styles from './AnswerList.module.css';

interface AnswerListProps {
  guild: Guild;
  prompt: OnboardingPrompt;
  errors?: (string | undefined)[];
  isNarrow: boolean;
}

/** The answers of a question, in the order that members see them. */
export const AnswerList = ({ guild, prompt, errors, isNarrow }: AnswerListProps) => {
  const { options } = prompt;

  const sortable = useSortable({
    count: options.length,

    onMove: (from, to) => {
      changePrompt(guild, prompt.id, { options: options.toSpliced(from, 1).toSpliced(to, 0, options[from]!) });
    },
  });

  return (
    <div className={clsx(styles.answers, isNarrow && styles.narrow)}>
      {options.map((option, index) => (
        <SortableItem
          key={option.id}
          sortable={sortable}
          index={index}
          className={styles.place}
          aria-label={option.title}
        >
          <AnswerCard
            answer={option}
            hasError={Boolean(errors?.[index])}
            onClick={() => openAnswer(guild, prompt, option)}
          />
        </SortableItem>
      ))}

      {options.length < MaxCount.OnboardingAnswers && (
        <Clickable className={clsx(styles.place, styles.add)} onClick={() => openNewAnswer(guild, prompt)}>
          <CirclePlusIcon className={styles.plus} size="md" color="currentColor" />

          <Text variant="body-md/medium" color="text-strong">
            {intl.string(t.ONBOARDING_PROMPT_ADD_OPTION)}
          </Text>
        </Clickable>
      )}
    </div>
  );
};
