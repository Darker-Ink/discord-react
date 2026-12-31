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
        <AuthMessage title="Verifying your email" description="This may take a moment." isLoading />
      )}

      {status === 'succeeded' && (
        <AuthMessage
          image={emailVerifiedUrl}
          title="Email Verified!"
          buttonText="Continue to Discord"
          onClick={() => navigate(getChannelPath(null))}
        />
      )}

      {status === 'failed' && (
        <AuthMessage
          title="Email verification link has expired."
          description="Please log in and resend the link."
          buttonText="Log In"
          onClick={() => navigate(LOGIN_PATH)}
        />
      )}
    </AuthScreen>
  );
};
