import { useState } from 'react';
import { isTooYoung } from '@/features/auth/lib/ageGate';
import { AgeGate } from './AgeGate';
import { AuthScreen } from './AuthScreen';
import { RegisterForm } from './RegisterForm';

export const RegisterScreen = () => {
  const [isBlocked, setIsBlocked] = useState(isTooYoung);

  return <AuthScreen>{isBlocked ? <AgeGate /> : <RegisterForm onTooYoung={() => setIsBlocked(true)} />}</AuthScreen>;
};
