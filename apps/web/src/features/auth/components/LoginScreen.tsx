import { intl, t } from '@discord-react/intl';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { AuthScreen } from './AuthScreen';
import { CredentialsForm } from './CredentialsForm';
import { MfaForm } from './MfaForm';
import { PhoneCodeForm } from './PhoneCodeForm';
import { RestoreAccount } from './RestoreAccount';
import { SuspendedAccount } from './SuspendedAccount';

const Step = () => {
  const login = useLogin();
  const { step } = login;

  switch (step.name) {
    case 'credentials':
      return <CredentialsForm login={login} />;

    case 'mfa':
      return (
        <MfaForm
          challenge={step.challenge}
          onSubmit={(method, code) => login.verifyMfa(method, code, step.challenge)}
          onCancel={login.cancel}
        />
      );

    case 'phone-verification':
      return (
        <PhoneCodeForm
          title={intl.string(t.PHONE_IP_AUTHORIZATION_TITLE)}
          description={t.PHONE_IP_AUTHORIZATION_SUBTITLE_RESEND}
          onSubmit={login.verifyLocation}
          onResend={login.resendPhoneCode}
          onCancel={login.cancel}
        />
      );

    case 'password-reset':
      return (
        <PhoneCodeForm
          title={intl.string(t.PASSWORD_RECOVERY_VERIFY_PHONE_TITLE)}
          description={t.PASSWORD_RECOVERY_VERIFY_PHONE_SUBTITLE_RESEND}
          onSubmit={login.verifyPasswordReset}
          onResend={login.resendPhoneCode}
          onCancel={login.cancel}
        />
      );

    case 'suspended':
      return <SuspendedAccount onCancel={login.startOver} />;

    default:
      return <RestoreAccount issue={step.name} onRestore={login.restoreAccount} onCancel={login.startOver} />;
  }
};

export const LoginScreen = () => (
  <AuthScreen>
    <Step />
  </AuthScreen>
);
