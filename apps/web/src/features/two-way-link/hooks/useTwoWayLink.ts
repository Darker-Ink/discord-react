import { APIError } from '@discord/core';
import { useEffect, useEffectEvent, useState } from 'react';
import type { AuthorizeResult } from '@/features/apps';
import type { LinkAnswer, TwoWayPlatform } from '@/features/two-way-link/lib/types';
import { client } from '@/shared/lib/client';
import { openServicePage } from '@/shared/lib/openServicePage';

/** The platform's page is open in the browser while it's `waiting`. */
export type LinkStep = 'intro' | 'signIn' | 'waiting' | 'consent' | 'linked' | 'failed';

/** What belongs to the code that the platform's page sends back. */
const readState = (url: string) => {
  const state = new URL(url).searchParams.get('state');

  if (!state) {
    throw new Error("The platform's page has no state");
  }

  return state;
};

/** The steps of connecting an account whose platform gets access to Discord too. */
export const useTwoWayLink = (platform: TwoWayPlatform) => {
  const [step, setStep] = useState<LinkStep>('intro');
  const [expectedState, setExpectedState] = useState<string | null>(null);
  const [answer, setAnswer] = useState<LinkAnswer | null>(null);
  const [errorCode, setErrorCode] = useState<number>();

  const fail = (code?: number) => {
    setExpectedState(null);
    setErrorCode(code);
    setStep('failed');
  };

  /** Opens the platform's page. Works again when the user closed it. */
  const openPage = async () => {
    try {
      const url = await openServicePage(() => client.connections.authorizeBothWays(platform));

      setExpectedState(readState(url));
      setStep('waiting');
    } catch {
      fail();
    }
  };

  const handleAnswer = useEffectEvent((code: string, state: string) => {
    if (state !== expectedState) {
      return;
    }

    setExpectedState(null);
    setAnswer({ code, state });
    setStep('consent');
  });

  useEffect(
    () =>
      client.subscribe('USER_CONNECTIONS_LINK_CALLBACK', ({ callback_code: code, callback_state: state }) =>
        handleAnswer(code, state),
      ),
    [],
  );

  /** With what Discord gave the platform's app. */
  const finish = async ({ location }: AuthorizeResult) => {
    const params = location ? new URL(location).searchParams : null;

    if (!answer || !params || params.has('error')) {
      fail();

      return;
    }

    try {
      await client.connections.finish(platform, { ...answer, two_way_link_code: params.get('code') ?? undefined });
      setStep('linked');
    } catch (error) {
      fail(error instanceof APIError ? error.code : undefined);
    }
  };

  return { step, errorCode, showSignIn: () => setStep('signIn'), openPage, finish };
};
