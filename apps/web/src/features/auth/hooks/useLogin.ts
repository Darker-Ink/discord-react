import {
  getLoginIssue,
  isUnsolvedCaptcha,
  type LoginIssue,
  type MfaAnswer,
  type MfaChallenge,
} from '@discord-react/core';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useStore } from 'zustand';
import { useFormSubmit } from '@/features/modals';
import { openPasswordResetModal } from '@/features/auth/components/PasswordResetModal';
import { countryStore } from '@/features/auth/lib/country';
import { createLogin } from '@/features/auth/lib/loginName';
import { getTypedEmail } from '@/features/auth/lib/typedEmail';
import { client } from '@/shared/lib/client';
import { RESET_PASSWORD_PATH } from '@/shared/lib/routes';

type LoginStep =
  | { name: 'credentials' }
  | { name: 'mfa'; challenge: MfaChallenge }
  | { name: 'password-reset' }
  | { name: Exclude<LoginIssue, 'suspended'> };

const FIRST_STEP: LoginStep = { name: 'credentials' };

/** The steps of a login. They end with the client logged in. `startName` is what's in the field at first. */
export const useLogin = (startName = getTypedEmail()) => {
  const [step, setStep] = useState<LoginStep>(FIRST_STEP);
  const [name, setName] = useState(startName);
  const [password, setPassword] = useState('');

  const [, navigate] = useLocation();
  const { code: countryCode } = useStore(countryStore);
  const login = createLogin(name, countryCode);

  /** Goes to the step for what's in the way. Throws what the current step has to show. */
  const handleError = (error: unknown, phoneStep: LoginStep = { name: 'phone-verification' }) => {
    const issue = getLoginIssue(error);

    // Discord shows the account's standing then, which isn't here yet.
    if (issue === 'suspended') {
      return;
    }

    if (issue) {
      setStep(issue === 'phone-verification' ? phoneStep : { name: issue });
    } else if (!isUnsolvedCaptcha(error)) {
      throw error;
    }
  };

  const loginForm = useFormSubmit(async (undelete: boolean) => {
    setStep(FIRST_STEP);

    try {
      const challenge = await client.auth.login({ login, password, undelete });

      if (challenge) {
        setStep({ name: 'mfa', challenge });
      }
    } catch (error) {
      handleError(error);
    }
  });

  const resetForm = useFormSubmit(async () => {
    try {
      openPasswordResetModal(await client.auth.forgotPassword(login), login);
    } catch (error) {
      handleError(error, { name: 'password-reset' });
    }
  });

  const logIn = (undelete: boolean) => {
    resetForm.clearErrors();
    void loginForm.submit(undelete);
  };

  return {
    step,
    name,
    password,
    setName,
    setPassword,

    fieldErrors: { ...loginForm.fieldErrors, ...resetForm.fieldErrors },
    isLoggingIn: loginForm.isPending,

    logIn: () => logIn(false),
    restoreAccount: () => logIn(true),

    requestPasswordReset: () => {
      loginForm.clearErrors();
      void resetForm.submit();
    },

    verifyMfa: async (answer: MfaAnswer, challenge: MfaChallenge) => {
      try {
        await client.auth.verifyMfa(answer, challenge);
      } catch (error) {
        handleError(error);
      }
    },

    /** The text message was sent because of the new location. */
    verifyLocation: async (code: string) => {
      await client.auth.authorizeLocation(await client.auth.verifyPhone(login, code));
      logIn(false);
    },

    verifyPasswordReset: async (code: string) => {
      const token = await client.auth.verifyPhone(login, code);

      navigate(`${RESET_PASSWORD_PATH}?${new URLSearchParams({ token, from_login: 'true' })}`);
    },

    resendPhoneCode: () => void client.auth.resendPhoneCode(login).catch(() => undefined),

    /** Goes back to what was typed. */
    cancel: () => {
      loginForm.clearErrors();
      resetForm.clearErrors();
      setStep(FIRST_STEP);
    },

    /** Goes back to an empty form. */
    startOver: () => {
      setName('');
      setPassword('');
      setStep(FIRST_STEP);
    },
  };
};

export type Login = ReturnType<typeof useLogin>;
