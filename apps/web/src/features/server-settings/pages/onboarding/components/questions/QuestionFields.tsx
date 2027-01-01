import { MaxCount, MaxLength, type Guild, type OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Checkbox, Field, Stack, TextInput } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { useTextChannels } from '@/features/server-settings/pages/onboarding/hooks/useTextChannels';
import { getGuaranteed } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { changePrompt, useQuestionErrors } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { AnswerList } from './AnswerList';
import { QuestionExamples } from './QuestionExamples';
import styles from './QuestionFields.module.css';

interface QuestionFieldsProps {
  guild: Guild;
  prompt: OnboardingPrompt;
  name: string;
  isNarrow: boolean;
  showsChannelCount: boolean;

  /** At the end of the last row. */
  buttons: ReactNode;
}

const useRequiredLabel = (guild: Guild, prompt: OnboardingPrompt, showsChannelCount: boolean) => {
  const ids = useDefaultChannels(guild.id);
  const channels = useTextChannels(guild.id);

  if (!showsChannelCount) {
    return intl.string(t.ONBOARDING_PROMPT_REQUIRED_LABEL);
  }

  const count = getGuaranteed(guild, channels, ids, [prompt]).length - getGuaranteed(guild, channels, ids, []).length;

  return intl.formatToPlainString(t.ONBOARDING_PROMPT_REQUIRED_LABEL_WITH_COUNT, { count });
};

export const QuestionFields = ({ guild, prompt, name, isNarrow, showsChannelCount, buttons }: QuestionFieldsProps) => {
  const errors = useQuestionErrors(prompt.id);
  const requiredLabel = useRequiredLabel(guild, prompt, showsChannelCount);

  // They're gone for good once something was written.
  const [hasExamples, setHasExamples] = useState(prompt.title === '');

  if (hasExamples && prompt.title !== '') {
    setHasExamples(false);
  }

  const change = (changes: Partial<OnboardingPrompt>) => changePrompt(guild, prompt.id, changes);
  const counts = { count: prompt.options.length, total: MaxCount.OnboardingAnswers };
  const isDropdown = prompt.options.length >= MaxCount.OnboardingAnswerCards;

  return (
    <>
      <Stack gap={16}>
        <TextInput
          label={name}
          value={prompt.title}
          placeholder={intl.string(t.ONBOARDING_PROMPT_TITLE_PLACEHOLDER)}
          maxLength={MaxLength.OnboardingQuestion}
          error={errors?.title}
          onChange={(title) => change({ title })}
        />

        {hasExamples && <QuestionExamples onPick={(title) => change({ title })} />}

        <Field
          label={
            isDropdown
              ? intl.formatToPlainString(t.ONBOARDING_PROMPT_DROPDOWN_OPTIONS_HEADER, counts)
              : intl.formatToPlainString(t.ONBOARDING_PROMPT_OPTIONS_HEADER, counts)
          }
          errorMessage={errors?.answers ?? errors?.byAnswer.find(Boolean)}
        >
          <AnswerList guild={guild} prompt={prompt} errors={errors?.byAnswer} isNarrow={isNarrow} />
        </Field>
      </Stack>

      <div className={styles.footer}>
        <div className={styles.checkboxes}>
          <Checkbox
            label={intl.string(t.ONBOARDING_PROMPT_ALLOW_MULTIPLE_LABEL)}
            checked={!prompt.single_select}
            onChange={(isMultiple) => change({ single_select: !isMultiple })}
          />

          {prompt.in_onboarding && (
            <Checkbox label={requiredLabel} checked={prompt.required} onChange={(required) => change({ required })} />
          )}
        </div>

        {buttons}
      </div>
    </>
  );
};
