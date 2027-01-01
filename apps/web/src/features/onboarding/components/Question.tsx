import type { Guild, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildOnboardingPromptType } from 'discord-api-types/v10';
import { ArrowLargeRightIcon, Button, Heading, ScrollerThin, Text, Tooltip } from 'discord-mana';
import { AnswerCard } from '@/features/channel-browser/components/customize/AnswerCard';
import { AnswerSelect } from '@/features/channel-browser/components/customize/AnswerSelect';
import { useAnswers } from '@/features/channel-browser/hooks/useAnswers';
import { useCommonCounts } from '@/features/onboarding/hooks/useCommonCounts';
import { client } from '@/shared/lib/client';
import { AnswerHelp } from './AnswerHelp';
import styles from './Question.module.css';
import { StepCard } from './StepCard';

interface QuestionProps {
  guild: Guild;
  prompt: OnboardingPrompt;
  index: number;
  count: number;

  /** Nothing comes after it, rules neither. */
  isLast: boolean;

  isSending: boolean;
  onBack: () => void;
  onNext: () => void;
  onFinish: () => unknown;
}

const getForwardText = (isLast: boolean, hasAnswer: boolean) => {
  if (isLast) {
    return `${intl.string(t.FINISH)} 🎉`;
  }

  return intl.string(hasAnswer ? t.NEXT : t.SKIP);
};

export const Question = (props: QuestionProps) => {
  const { guild, prompt, index, count, isLast, isSending, onBack, onNext, onFinish } = props;
  const answers = useAnswers(guild.id, prompt);
  const countCommon = useCommonCounts(guild.id);

  const hasAnswer = answers.length > 0;
  const needsAnswer = prompt.required && !hasAnswer;

  const pick = (optionId: string, isPicked: boolean) => {
    client.onboarding.setOption(guild.id, prompt, optionId, isPicked);
  };

  const options = prompt.options.map((option) => ({ option, isNew: false }));

  return (
    <StepCard
      help={<AnswerHelp guild={guild} prompt={prompt} answers={answers} />}
      action={
        <Tooltip asContainer text={needsAnswer ? intl.string(t.ONBOARDING_REQUIRED_QUESTION) : null}>
          <Button
            variant={hasAnswer ? 'primary' : 'secondary'}
            text={getForwardText(isLast, hasAnswer)}
            icon={isLast ? undefined : ArrowLargeRightIcon}
            iconPosition="end"
            disabled={needsAnswer || isSending}
            loading={isSending}
            onClick={() => void (isLast ? onFinish() : onNext())}
          />
        </Tooltip>
      }
      onBack={index > 0 ? onBack : undefined}
    >
      <ScrollerThin className={styles.scroller}>
        <div className={styles.info}>
          <Text variant="body-sm/medium" color="text-muted">
            {intl.format(t.ONBOARDING_QUESTION_COUNT, { currentQuestion: index + 1, questionCount: count })}
          </Text>

          {prompt.required && (
            <>
              <span className={styles.dot} />

              <Text variant="body-sm/medium" color="text-brand">
                {intl.string(t.ONBOARDING_PROMPT_REQUIRED_LABEL)}
              </Text>
            </>
          )}
        </div>

        <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
          {prompt.title}
        </Heading>

        {prompt.type === GuildOnboardingPromptType.Dropdown ? (
          <AnswerSelect options={options} answers={answers} onPick={pick} />
        ) : (
          <div className={styles.answers}>
            {prompt.options.map((option) => (
              <AnswerCard
                key={option.id}
                option={option}
                isNew={false}
                commonCount={countCommon(option)}
                isPicked={answers.includes(option.id)}
                onPick={(isPicked) => pick(option.id, isPicked)}
              />
            ))}
          </div>
        )}
      </ScrollerThin>
    </StepCard>
  );
};
