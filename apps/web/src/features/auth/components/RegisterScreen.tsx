import { useState } from 'react';
import { useServerPicker } from '@/features/servers';
import { isTooYoung } from '@/features/auth/lib/ageGate';
import { AgeGate } from './AgeGate';
import { AuthScreen } from './AuthScreen';
import { RegisterForm } from './RegisterForm';

export const RegisterScreen = () => {
  const [isBlocked, setIsBlocked] = useState(isTooYoung);

  useServerPicker();

  return (
    <AuthScreen hasServerButton>
      {isBlocked ? <AgeGate /> : <RegisterForm onTooYoung={() => setIsBlocked(true)} />}
    </AuthScreen>
  );
};
