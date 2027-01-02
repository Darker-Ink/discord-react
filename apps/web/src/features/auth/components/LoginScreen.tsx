import { useState } from 'react';
import { useStore } from 'zustand';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { useTokenLoginShortcut } from '@/features/auth/hooks/useTokenLoginShortcut';
import { isAddingAccount, stopAddingAccount, useServerPicker } from '@/features/servers';
import { useUnofficialNotice } from '@/features/unofficial';
import { accounts } from '@/shared/lib/accounts';
import { AuthScreen } from './AuthScreen';
import { ChooseAccount } from './ChooseAccount';
import { CredentialsForm } from './CredentialsForm';
import { LoginStep } from './LoginStep';

const Step = () => {
  const login = useLogin();
  const hasAccounts = useStore(accounts.store, (state) => state.accounts.length > 0);
  const [isAdding, setIsAdding] = useState(isAddingAccount);
  const [isDismissed, setIsDismissed] = useState(isAdding);

  const goBack = () => {
    stopAddingAccount();
    setIsAdding(false);
    setIsDismissed(false);
  };

  if (login.step.name !== 'credentials') {
    return <LoginStep login={login} />;
  }

  return hasAccounts && !isDismissed ? (
    <ChooseAccount onDismiss={() => setIsDismissed(true)} />
  ) : (
    <CredentialsForm login={login} onBack={hasAccounts && isAdding ? goBack : undefined} />
  );
};

export const LoginScreen = () => {
  useTokenLoginShortcut();
  useUnofficialNotice();
  useServerPicker();

  return (
    <AuthScreen hasServerButton>
      <Step />
    </AuthScreen>
  );
};
