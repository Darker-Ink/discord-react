import type { MfaChallenge, MfaMethod } from '@discord-react/core';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { getLinkToken } from '@/features/auth/lib/linkToken';
import { client } from '@/shared/lib/client';
import { getChannelPath, LOGIN_PATH } from '@/shared/lib/routes';
import { AuthScreen } from './AuthScreen';
import { MfaForm } from './MfaForm';
import { NewPasswordForm } from './NewPasswordForm';

/** Opened from the email about a forgotten password. */
export const ResetPasswordScreen = () => {
  const [, navigate] = useLocation();
  const [token] = useState(getLinkToken);
  const [password, setPassword] = useState('');
  const [challenge, setChallenge] = useState<MfaChallenge | null>(null);

  const resetPassword = async (mfa?: { challenge: MfaChallenge; method: MfaMethod; code: string }) => {
    if (token === null) {
      return;
    }

    const next = await client.auth.resetPassword(token, password, mfa);

    if (next === null) {
      navigate(getChannelPath(null), { replace: true });
    } else if (next === 'login') {
      navigate(LOGIN_PATH, { state: { passwordReset: true } });
    } else {
      setChallenge(next);
    }
  };

  return (
    <AuthScreen>
      {challenge ? (
        <MfaForm
          challenge={challenge}
          onSubmit={(method, code) => resetPassword({ challenge, method, code })}
          onCancel={() => setChallenge(null)}
        />
      ) : (
        <NewPasswordForm password={password} onChange={setPassword} onSubmit={() => resetPassword()} />
      )}
    </AuthScreen>
  );
};
