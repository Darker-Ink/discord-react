import { intl, t } from '@discord/i18n';
import { ArrowSmallLeftIcon, Button } from 'discord-mana';
import { use, useEffect, useRef } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { SafetyPage } from '@/features/server-settings/pages/safety/SafetyPage';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { client } from '@/shared/lib/client';
import { ChannelsStep } from './components/channels/ChannelsStep';
import { GuideStep } from './components/guide/GuideStep';
import { QuestionsStep } from './components/questions/QuestionsStep';
import { OnboardingOverview } from './components/review/OnboardingOverview';
import { ReviewStep } from './components/review/ReviewStep';
import { OnboardingIntro } from './components/wizard/OnboardingIntro';
import { StepBar } from './components/wizard/StepBar';
import { resetOnboarding } from './lib/saveStep';
import { goToStep, isSetUp, useStep, type OnboardingStep } from './lib/steps';
import styles from './OnboardingPage.module.css';

const STEPS = {
  safety: SafetyPage,
  channels: ChannelsStep,
  questions: QuestionsStep,
  guide: GuideStep,
  review: ReviewStep,
};

const Content = ({ step, isDone }: { step: OnboardingStep; isDone: boolean }) => {
  if (step === 'landing' || (step === 'review' && isDone)) {
    return isDone ? <OnboardingOverview /> : <OnboardingIntro />;
  }

  const Step = STEPS[step];

  return <Step />;
};

/** What new members see first: questions, channels and the Server Guide. */
export const OnboardingPage = () => {
  const guild = useOpenGuild();
  const step = useStep(guild.id);
  const isDone = isSetUp(guild);
  const { tryToLeave } = use(UnsavedChangesContext);
  const contentRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);

  useEffect(() => {
    void client.onboarding.load(guild.id, { force: true }).catch(() => undefined);
    void client.onboarding.loadServerGuide(guild.id, { force: true }).catch(() => undefined);
  }, [guild.id]);

  // The button that leads to the next step may be gone by then.
  useEffect(() => {
    if (shownStep.current !== step) {
      shownStep.current = step;

      const heading = contentRef.current?.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6');

      heading?.setAttribute('tabindex', '-1');
      heading?.focus();
    }
  }, [step]);

  const goBack = () => {
    tryToLeave(() => {
      resetOnboarding();
      goToStep(guild.id, 'landing');
    });
  };

  return (
    <div className={styles.page}>
      {step !== 'landing' && !isDone && <StepBar guildId={guild.id} step={step} />}

      {step !== 'landing' && isDone && (
        <div>
          <Button
            size="sm"
            variant="secondary"
            icon={ArrowSmallLeftIcon}
            iconPosition="start"
            text={intl.string(t.BACK)}
            onClick={goBack}
          />
        </div>
      )}

      <div ref={contentRef} className={styles.content}>
        <Content step={step} isDone={isDone} />
      </div>
    </div>
  );
};
