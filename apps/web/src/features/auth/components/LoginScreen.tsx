import { useLogin } from '@/features/auth/hooks/useLogin';
import { AuthScreen } from './AuthScreen';
import { CredentialsForm } from './CredentialsForm';
import { LoginStep } from './LoginStep';

export const LoginScreen = () => {
  const login = useLogin();

  return (
    <AuthScreen>
      {login.step.name === 'credentials' ? <CredentialsForm login={login} /> : <LoginStep login={login} />}
    </AuthScreen>
  );
};
