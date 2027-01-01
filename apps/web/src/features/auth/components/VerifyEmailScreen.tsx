import { intl, t } from '@discord-react/intl';
import { useLocation } from 'wouter';
import emailVerifiedUrl from '@/features/auth/assets/email-verified.svg?url';
import { useLinkRequest } from '@/features/auth/hooks/useLinkRequest';
import { client } from '@/shared/lib/client';
import { getChannelPath, LOGIN_PATH } from '@/shared/lib/routes';
import { AuthMessage } from './AuthMessage';
import { AuthScreen } from './AuthScreen';

/** Opened from the email to a new address. */
export const VerifyEmailScreen = () => {
  const [, navigate] = useLocation();
  const status = useLinkRequest(client.auth.verifyEmail);

  return (
    <AuthScreen>
      {status === 'pending' && (
        <AuthMessage
          title={intl.string(t.VERIFICATION_VERIFYING)}
          description={intl.string(t.ACTION_MAY_TAKE_A_MOMENT)}
          isLoading
        />
      )}

      {status === 'succeeded' && (
        <AuthMessage
          image={emailVerifiedUrl}
          title={intl.string(t.VERIFICATION_VERIFIED)}
          buttonText={intl.string(t.VERIFICATION_OPEN_DISCORD)}
          onClick={() => navigate(getChannelPath(null))}
        />
      )}

      {status === 'failed' && (
        <AuthMessage
          title={intl.string(t.VERFICATION_EXPIRED)}
          description={intl.string(t._AUTH_VERFICATION_EXPIRED_SUGGESTION)}
          buttonText={intl.string(t._LOGIN)}
          onClick={() => navigate(LOGIN_PATH)}
        />
      )}
    </AuthScreen>
  );
};
