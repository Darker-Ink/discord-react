import type { Guild, Onboarding, OnboardingPrompt } from '@discord/core';
import clsx from 'clsx';
import { GuildOnboardingPromptType } from 'discord-api-types/v10';
import { Badge, Heading, Text } from 'discord-mana';
import { usePromptAnswers } from '@/features/channel-browser/hooks/usePromptAnswers';
import { isNewPrompt, isUnseen } from '@/features/channel-browser/lib/sortPrompts';
import { AnswerCard } from './AnswerCard';
import { AnswerSelect } from './AnswerSelect';
import { PromptHelp } from './PromptHelp';
import styles from './PromptSection.module.css';

interface PromptSectionProps {
  guild: Guild;
  onboarding: Onboarding;
  prompt: OnboardingPrompt;
}

/** A question with its answers. */
export const PromptSection = ({ guild, onboarding, prompt }: PromptSectionProps) => {
  const { answers, hasError, justPicked, pick } = usePromptAnswers(guild, prompt);
  const isNew = isNewPrompt(prompt, onboarding);

  const options = prompt.options.map((option) => ({ option, isNew: !isNew && isUnseen(option, onboarding) }));

  return (
    <section className={clsx(styles.prompt, isNew && styles.new)}>
      {isNew && (
        <div className={styles.badge}>
          <Badge type="new" variant="primary" />
        </div>
      )}

      <Heading variant="heading-sm/semibold" color="text-strong">
        {prompt.title}
        {prompt.required && <span className={clsx(styles.required, hasError && styles.error)}>*</span>}
      </Heading>

      {prompt.type === GuildOnboardingPromptType.Dropdown ? (
        <AnswerSelect options={options} answers={answers} onPick={pick} />
      ) : (
        <div className={styles.answers}>
          {options.map(({ option, isNew }) => (
            <AnswerCard
              key={option.id}
              option={option}
              isNew={isNew}
              isPicked={answers.includes(option.id)}
              onPick={(isPicked) => pick(option.id, isPicked)}
            />
          ))}
        </div>
      )}

      <Text className={styles.help} variant="body-xs/normal" color="text-muted">
        <PromptHelp guild={guild} prompt={prompt} justPicked={justPicked} />
      </Text>
    </section>
  );
};
