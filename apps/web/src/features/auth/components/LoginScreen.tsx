import { useLogin } from '@/features/auth/hooks/useLogin';
import { AuthScreen } from './AuthScreen';
import { CredentialsForm } from './CredentialsForm';
import { MfaForm } from './MfaForm';
import { PhoneCodeForm } from './PhoneCodeForm';
import { RestoreAccount } from './RestoreAccount';
import { SuspendedAccount } from './SuspendedAccount';

const Step = () => {
  const { step, logIn, verifyMfa, verifyPhone, resendPhoneCode, restoreAccount, reset } = useLogin();

  switch (step.name) {
    case 'credentials':
      return <CredentialsForm onSubmit={logIn} />;

    case 'mfa':
      return (
        <MfaForm
          challenge={step.challenge}
          onSubmit={(method, code) => verifyMfa(method, code, step.challenge)}
          onCancel={reset}
        />
      );

    case 'phone-verification':
      return <PhoneCodeForm onSubmit={verifyPhone} onResend={resendPhoneCode} onCancel={reset} />;

    case 'suspended':
      return <SuspendedAccount onCancel={reset} />;

    default:
      return <RestoreAccount issue={step.name} onRestore={restoreAccount} onCancel={reset} />;
  }
};

export const LoginScreen = () => (
  <AuthScreen>
    <Step />
  </AuthScreen>
);
