import { intl, t } from '@discord-react/intl';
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
    title: t.IP_AUTHORIZATION_SUCCEEDED,
    description: t._AUTH_IP_AUTH_SUCCEEDED_SUGGESTION,
  },

  failed: {
    title: t.AUTHORIZATION_EXPIRED,
    description: t._AUTH_EXPIRED_SUGGESTION,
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
            <AuthHeader title={intl.string(t.AUTHORIZING)} />
          </div>
        ) : (
          <div className={styles.result}>
            {status === 'failed' && <img className={styles.image} src={expiredUrl} alt="" />}
            <AuthHeader title={intl.string(TEXTS[status].title)} description={intl.string(TEXTS[status].description)} />
            <Button text={intl.string(t._LOGIN)} fullWidth onClick={() => navigate(LOGIN_PATH)} />
          </div>
        )}
      </AuthBox>
    </AuthScreen>
  );
};
