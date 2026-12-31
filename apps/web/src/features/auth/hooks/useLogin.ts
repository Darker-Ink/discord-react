import {
  getLoginIssue,
  type Credentials,
  type LoginIssue,
  type MfaChallenge,
  type MfaMethod,
} from '@discord-react/core';
import { useState } from 'react';
import { client } from '@/shared/lib/client';

export type LoginStep = { name: 'credentials' } | { name: 'mfa'; challenge: MfaChallenge } | { name: LoginIssue };

const FIRST_STEP: LoginStep = { name: 'credentials' };

/** The steps of a login. The actions throw what the current step has to show, and end with the client logged in. */
export const useLogin = () => {
  const [step, setStep] = useState<LoginStep>(FIRST_STEP);

  // Some steps have to log in again.
  const [credentials, setCredentials] = useState<Credentials>({ login: '', password: '' });

  const goOn = async (request: Promise<MfaChallenge | null | void>) => {
    try {
      const challenge = await request;

      if (challenge) {
        setStep({ name: 'mfa', challenge });
      }
    } catch (error) {
      const issue = getLoginIssue(error);

      if (!issue) {
        throw error;
      }

      setStep({ name: issue });
    }
  };

  return {
    step,

    logIn: (next: Credentials) => {
      setCredentials(next);

      return goOn(client.auth.login(next));
    },

    verifyMfa: (method: MfaMethod, code: string, challenge: MfaChallenge) => {
      return goOn(client.auth.verifyMfa(method, code, challenge));
    },

    verifyPhone: async (code: string) => {
      await client.auth.authorizeLocation(credentials.login, code);
      await goOn(client.auth.login(credentials));
    },

    resendPhoneCode: () => client.auth.resendPhoneCode(credentials.login),

    restoreAccount: () => goOn(client.auth.login({ ...credentials, undelete: true })),

    /** Starts over. */
    reset: () => {
      setCredentials({ login: '', password: '' });
      setStep(FIRST_STEP);
    },
  };
};
