import type { Guild, OnboardingStep } from '@discord/core';
import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { useComplete } from '@/features/onboarding/hooks/useComplete';
import { useIsBlocked } from '@/features/onboarding/hooks/useIsBlocked';
import { useRules } from '@/features/onboarding/hooks/useRules';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { Backdrop } from './Backdrop';
import { Cover } from './Cover';
import styles from './OnboardingScreen.module.css';
import { PrivacyNote } from './PrivacyNote';
import { Question } from './Question';
import { Rules } from './Rules';

/** Whoever finishes goes on to where they wanted to be. This is for when nothing does that. */
const LEAVE_DELAY = 1000;

const Steps = ({ guild }: { guild: Guild }) => {
  const { value, step = 'cover' } = useClientStore('onboarding', (state) => state.onboarding[guild.id]) ?? {};
  const rules = useRules(guild);
  const { isSending, complete } = useComplete(guild.id);

  // Only the first page and what follows it come in with a movement.
  const [isAnimated, setAnimated] = useState(true);

  useEffect(() => {
    void client.members.countRoles(guild.id).catch(() => undefined);
  }, [guild.id]);

  const prompts = value?.prompts.filter((prompt) => prompt.in_onboarding) ?? [];
  const isLast = step === prompts.length - 1;

  const goTo = (next: OnboardingStep) => {
    setAnimated(step === 'cover');
    client.onboarding.setStep(guild.id, next);
  };

  const renderStep = () => {
    if (step === 'cover') {
      return <Cover guild={guild} onDone={() => goTo(0)} />;
    }

    if (step === 'rules') {
      return (
        rules && (
          <Rules
            guild={guild}
            {...rules}
            isSending={isSending}
            onBack={() => goTo(prompts.length - 1)}
            onFinish={complete}
          />
        )
      );
    }

    return (
      prompts[step] && (
        <Question
          key={prompts[step].id}
          guild={guild}
          prompt={prompts[step]}
          index={step}
          count={prompts.length}
          isLast={isLast && !rules}
          isSending={isSending}
          onBack={() => goTo(step - 1)}
          onNext={() => goTo(isLast ? 'rules' : step + 1)}
          onFinish={complete}
        />
      )
    );
  };

  return (
    <Backdrop guild={guild}>
      <div key={isAnimated ? step : 'steps'} className={clsx(isAnimated && styles.animated)}>
        {renderStep()}
      </div>

      {step === 'cover' && <PrivacyNote />}
    </Backdrop>
  );
};

/** What a server asks new members before they see it. */
export const OnboardingScreen = ({ guild }: { guild: Guild }) => {
  const status = useClientStore('onboarding', (state) => state.onboarding[guild.id]?.status);
  const isStarting = useIsBlocked(guild.id) && (!status || status === 'started');
  const isDone = status !== 'ready' && !isStarting;

  useEffect(() => {
    if (!isDone) {
      return;
    }

    const timer = setTimeout(
      () => navigate(getChannelPath(guild.id), { replace: true }),
      status === 'completed' ? LEAVE_DELAY : 0,
    );

    return () => clearTimeout(timer);
  }, [isDone, status, guild.id]);

  return status === 'ready' ? <Steps guild={guild} /> : null;
};
