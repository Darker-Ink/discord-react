import { intl, t } from '@discord-react/intl';
import type { PasskeyLogin } from '@/features/auth/hooks/usePasskeyLogin';
import { AuthLink } from './AuthLink';

export const PasskeyLink = ({ passkey }: { passkey: PasskeyLogin }) => (
  <AuthLink text={intl.string(t.SIGN_IN_WITH_PASSKEY)} disabled={passkey.isPending} onClick={passkey.logIn} />
);
