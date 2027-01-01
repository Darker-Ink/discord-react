import type { Login } from '@/features/auth/hooks/useLogin';
import { AuthBox } from './AuthBox';
import { MfaForm } from './MfaForm';
import { PhoneCodeStep } from './PhoneCodeStep';
import { RestoreAccount } from './RestoreAccount';

/** What can come between the credentials and the app, each in its own box. */
export const LoginStep = ({ login }: { login: Login }) => {
  const { step } = login;

  if (step.name === 'phone-verification' || step.name === 'password-reset') {
    return (
      <AuthBox>
        <PhoneCodeStep step={step.name} login={login} onCancel={login.cancel} />
      </AuthBox>
    );
  }

  switch (step.name) {
    case 'credentials':
      return null;

    case 'mfa':
      return (
        <MfaForm
          challenge={step.challenge}
          onAnswer={(answer) => login.verifyMfa(answer, step.challenge)}
          onCancel={login.cancel}
        />
      );

    default:
      return <RestoreAccount issue={step.name} onRestore={login.restoreAccount} onCancel={login.startOver} />;
  }
};
