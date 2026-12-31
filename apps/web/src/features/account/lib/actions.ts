import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';

interface AccountChanges {
  username?: string;
  email?: string;

  /** Proves that the old email was verified. */
  email_token?: string;

  avatar?: string | null;
  password?: string;
  new_password?: string;
}

export const updateAccount = async (changes: AccountChanges) => {
  const { token } = await request<{ token?: string }>('PATCH', '/users/@me', { body: changes });

  if (token) {
    client.auth.replaceToken(token);
  }
};

export const checkUsername = (username: string) => {
  return request<{ taken: boolean }>('POST', '/users/@me/pomelo-attempt', { body: { username } });
};

export const disableAccount = (password: string) => request('POST', '/users/@me/disable', { body: { password } });

export const deleteAccount = (password: string) => request('POST', '/users/@me/delete', { body: { password } });

export const logOut = () => {
  return request('POST', '/auth/logout', {
    body: { provider: null, token: null, voip_provider: null, voip_token: null },
  });
};

/** Sends a code to the current email, which is needed to change it. */
export const sendEmailCode = () => request('PUT', '/users/@me/email');

export const verifyEmailCode = async (code: string) => {
  const { token } = await request<{ token: string }>('POST', '/users/@me/email/verify-code', { body: { code } });

  return token;
};

export const resendVerificationEmail = () => request('POST', '/auth/verify/resend');

export const logOutSessions = (sessionIds: string[]) => {
  return request('POST', '/auth/sessions/logout', { body: { session_id_hashes: sessionIds } });
};

export const deauthorizeApp = (tokenId: string) => request('DELETE', `/oauth2/tokens/${tokenId}`);
