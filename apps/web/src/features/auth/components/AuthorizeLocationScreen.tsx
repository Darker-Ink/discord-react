import { Button, Spinner } from 'discord-mana';
import { useLocation } from 'wouter';
import expiredUrl from '@/features/auth/assets/location-expired.svg?url';
import { useLinkRequest } from '@/features/auth/hooks/useLinkRequest';
import { client } from '@/shared/lib/client';
import { LOGIN_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthScreen } from './AuthScreen';
import styles from './AuthorizeLocationScreen.module.css';

const TEXTS = {
  succeeded: {
    title: 'IP Address Authorized',
    description:
      'If you followed this link after trying to log in on the desktop or mobile app, please go back and try again.',
  },

  failed: {
    title: 'IP authorization link has expired.',
    description: 'Please log in to resend the link.',
  },
};

/** Opened from the email about a login from a new place. */
export const AuthorizeLocationScreen = () => {
  const [, navigate] = useLocation();
  const status = useLinkRequest(client.auth.authorizeLocation);

  return (
    <AuthScreen>
      <AuthBox>
        {status === 'pending' ? (
          <div className={styles.pending}>
            <Spinner />
            <AuthHeader title="Authorizing" />
          </div>
        ) : (
          <div className={styles.result}>
            {status === 'failed' && <img className={styles.image} src={expiredUrl} alt="" />}
            <AuthHeader {...TEXTS[status]} />
            <Button text="Log In" fullWidth onClick={() => navigate(LOGIN_PATH)} />
          </div>
        )}
      </AuthBox>
    </AuthScreen>
  );
};
