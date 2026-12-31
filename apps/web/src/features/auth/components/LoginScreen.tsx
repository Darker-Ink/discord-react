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
          title="Enter your confirmation code to verify it's you"
          description="We don’t recognize this location. We sent a confirmation code to the phone number connected to this account."
          onSubmit={login.verifyLocation}
          onResend={login.resendPhoneCode}
          onCancel={login.cancel}
        />
      );

    case 'password-reset':
      return (
        <PhoneCodeForm
          title="Enter your confirmation code to reset your password"
          description="An SMS was sent to the phone number connected to this account."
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
