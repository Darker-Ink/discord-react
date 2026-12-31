import { client } from '@/shared/lib/client';
import { openPasswordResetModal } from '@/features/auth/components/PasswordResetModal';
import { LoginFormError } from '@/features/auth/lib/formErrors';
import { isPhoneNumber, normalizeLogin } from '@/features/auth/lib/phoneNumber';
import { useRequest } from './useRequest';

const requestPasswordReset = async (login: string) => {
  const email = normalizeLogin(login);

  if (email === '') {
    throw new LoginFormError({ login: 'Enter your email first.' });
  }

  if (isPhoneNumber(email)) {
    throw new LoginFormError({ login: 'Enter your email instead. Phone numbers only work on discord.com.' });
  }

  const method = await client.auth.forgotPassword(email);

  openPasswordResetModal(method, email);
};

export const usePasswordReset = () => useRequest(requestPasswordReset);
