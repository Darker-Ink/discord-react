import { intl, t } from '@discord/i18n';
import { GuildOnboardingMode } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { Clickable, Text } from 'discord-mana';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { useHasQuestionErrors } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import {
  goToStep,
  LAST_STEP,
  SETUP_STEPS,
  type OnboardingStep,
} from '@/features/server-settings/pages/onboarding/lib/steps';
import styles from './StepBar.module.css';

interface StepBarProps {
  guildId: string;
  step: OnboardingStep;
}

type StepLabel = typeof t.GUILD_ONBOARDING_SETUP_STEP_SAFETY | typeof t.GUILD_ONBOARDING_SETUP_STEP_HOME;

const LABELS: Partial<Record<OnboardingStep, { label: StepLabel; advanced?: StepLabel }>> = {
  safety: { label: t.GUILD_ONBOARDING_SETUP_STEP_SAFETY },

  channels: {
    label: t.GUILD_ONBOARDING_SETUP_STEP_CHANNELS,
    advanced: t.GUILD_ONBOARDING_SETUP_STEP_CHANNELS_ADVANCED,
  },

  questions: {
    label: t.GUILD_ONBOARDING_SETUP_STEP_PROMPTS,
    advanced: t.GUILD_ONBOARDING_SETUP_STEP_PROMPTS_ADVANCED,
  },

  guide: { label: t.GUILD_ONBOARDING_SETUP_STEP_HOME },
  review: { label: t.GUILD_ONBOARDING_SETUP_STEP_REVIEW },
};

/** Where the user is while it's set up for the first time. All but the last step can be clicked. */
export const StepBar = ({ guildId, step: current }: StepBarProps) => {
  const isAdvanced = useSavedOnboarding(guildId).mode === GuildOnboardingMode.OnboardingAdvanced;
  const hasErrors = useHasQuestionErrors();

  return (
    <div className={styles.steps}>
      {SETUP_STEPS.map((step, index) => {
        const { label, advanced } = LABELS[step]!;
        const isCurrent = step === current;

        const content = (
          <>
            <div className={clsx(styles.line, isCurrent && styles.current)} />

            <Text variant="body-xs/medium" color={isCurrent ? 'text-brand' : 'text-muted'}>
              {intl.formatToPlainString((isAdvanced && advanced) || label, { stepNumber: index + 1 })}
            </Text>
          </>
        );

        return step === LAST_STEP ? (
          <div key={step} className={styles.step}>
            {content}
          </div>
        ) : (
          <Clickable
            key={step}
            className={clsx(styles.step, styles.clickable)}
            onClick={hasErrors ? undefined : () => goToStep(guildId, step)}
          >
            {content}
          </Clickable>
        );
      })}
    </div>
  );
};
