import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ArrowSmallLeftIcon, ArrowSmallRightIcon, Button, Text } from 'discord-mana';
import { use } from 'react';
import { useHasContent } from '@/features/server-settings/pages/onboarding/hooks/useHasContent';
import { useHasQuestionErrors } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { saveStep } from '@/features/server-settings/pages/onboarding/lib/saveStep';
import { LAST_STEP, moveStep, type OnboardingStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import styles from './StepButtons.module.css';

interface StepButtonsProps {
  guild: Guild;
  step: OnboardingStep;
}

/** At the bottom while it's set up for the first time. Both buttons save the step first. */
export const StepButtons = ({ guild, step }: StepButtonsProps) => {
  const { isEmphasized } = use(UnsavedChangesContext);
  const hasContent = useHasContent(guild.id, step);
  const hasErrors = useHasQuestionErrors() && step === 'questions';

  const move = async (by: 1 | -1) => {
    if (await saveStep(guild, step)) {
      moveStep(guild.id, step, by);
    }
  };

  return (
    <div className={clsx(styles.bar, isEmphasized && styles.emphasized)}>
      <Button
        size="sm"
        variant="secondary"
        icon={ArrowSmallLeftIcon}
        iconPosition="start"
        text={intl.string(t.BACK)}
        disabled={hasErrors}
        onClick={() => void move(-1)}
      />

      <div className={styles.next}>
        {hasErrors && (
          <Text variant="body-sm/normal" color="text-feedback-warning" role="alert">
            {intl.string(t.ONBOARDING_PROMPTS_INCOMPLETE)}
          </Text>
        )}

        {step !== LAST_STEP && (
          <Button
            size="sm"
            variant={hasContent ? 'primary' : 'secondary'}
            icon={ArrowSmallRightIcon}
            iconPosition="end"
            text={intl.string(hasContent ? t.NEXT : t.SKIP)}
            disabled={hasErrors}
            onClick={() => void move(1)}
          />
        )}
      </div>
    </div>
  );
};
