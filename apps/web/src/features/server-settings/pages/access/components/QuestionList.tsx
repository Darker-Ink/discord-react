import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import { accessDraft, createQuestion } from '@/features/server-settings/pages/access/lib/accessValues';
import { ExamplePills } from '@/shared/components/ExamplePills';
import { useDragOrder } from '@/shared/hooks/useDragOrder';
import { AddQuestion } from './AddQuestion';
import styles from './QuestionList.module.css';
import { QuestionRow } from './QuestionRow';

const EXAMPLES = [
  t.JOIN_RULES_APPLICATION_EXAMPLE_GAMES,
  t.JOIN_RULES_APPLICATION_EXAMPLE_FIND_US,
  t.JOIN_RULES_APPLICATION_EXAMPLE_UNIQUE,
];

const changeQuestions = (questions: VerificationField[]) => accessDraft.change({ questions });

export const QuestionList = ({ questions }: { questions: VerificationField[] }) => {
  const { draggedIndex, getDragProps } = useDragOrder(questions, changeQuestions);
  const add = (question: VerificationField) => changeQuestions([...questions, question]);

  return (
    <>
      <Heading className={styles.title} variant="body-xs/semibold" color="text-muted">
        {intl.format(t.JOIN_RULES_APPLICATION_QUESTION_COUNT, {
          currentCount: questions.length,
          maxCount: MaxCount.FormQuestions,
        })}
      </Heading>

      {questions.map((question, index) => (
        <QuestionRow
          key={index}
          question={question}
          isOnly={questions.length === 1}
          isDragged={index === draggedIndex}
          onChange={(changed) => changeQuestions(questions.with(index, changed))}
          onRemove={() => changeQuestions(questions.toSpliced(index, 1))}
          {...getDragProps(index)}
        />
      ))}

      {questions.length < MaxCount.FormQuestions && (
        <>
          <div className={styles.add}>
            <AddQuestion hasRules={questions.some(({ field_type: type }) => type === 'TERMS')} onAdd={add} />
          </div>

          <ExamplePills
            title={intl.string(t.JOIN_RULES_APPLICATION_EXAMPLES)}
            pills={EXAMPLES.map((example) => {
              const text = intl.string(example);

              return { text, onClick: () => add(createQuestion(text)) };
            })}
          />
        </>
      )}
    </>
  );
};
